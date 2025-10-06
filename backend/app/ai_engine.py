import openai
import cv2
import numpy as np
from PIL import Image
import json
from typing import Dict, List, Any, Optional
import chromadb
from sentence_transformers import SentenceTransformer
import os
import torch
from transformers import pipeline
import asyncio
from datetime import datetime

class MedicalAIEngine:
    def __init__(self):
        openai.api_key = os.getenv("OPENAI_API_KEY")
        self.embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
        self.chroma_client = chromadb.Client()
        self.literature_collection = self.chroma_client.get_or_create_collection("medical_literature")
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        
        # Initialize medical classification pipeline
        try:
            self.medical_classifier = pipeline(
                "image-classification",
                model="microsoft/resnet-50",
                device=0 if torch.cuda.is_available() else -1
            )
        except:
            self.medical_classifier = None

    async def analyze_medical_image(self, image_path: str, image_type: str, patient_context: Dict) -> Dict[str, Any]:
        """Comprehensive medical image analysis using multiple AI models"""
        try:
            # Load and preprocess image
            image = cv2.imread(image_path)
            if image is None:
                raise ValueError("Could not load image")
            
            # Perform multiple analyses
            quality_metrics = self._assess_image_quality(image)
            segmentation_results = await self._perform_segmentation(image, image_type)
            abnormality_detection = await self._detect_abnormalities_gpt4v(image_path, image_type, patient_context)
            anatomical_analysis = self._analyze_anatomy(image, image_type)
            
            # Combine results
            analysis_result = {
                "timestamp": datetime.now().isoformat(),
                "image_type": image_type,
                "quality_assessment": quality_metrics,
                "segmentation": segmentation_results,
                "abnormalities": abnormality_detection,
                "anatomical_features": anatomical_analysis,
                "overall_confidence": self._calculate_confidence(quality_metrics, abnormality_detection),
                "recommendations": self._generate_clinical_recommendations(abnormality_detection, patient_context)
            }
            
            return analysis_result
            
        except Exception as e:
            return {
                "error": str(e),
                "timestamp": datetime.now().isoformat(),
                "status": "failed"
            }

    def _assess_image_quality(self, image: np.ndarray) -> Dict[str, float]:
        """Advanced image quality assessment"""
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Calculate multiple quality metrics
        contrast = np.std(gray)
        brightness = np.mean(gray)
        sharpness = cv2.Laplacian(gray, cv2.CV_64F).var()
        
        # Noise estimation
        noise_level = np.std(cv2.GaussianBlur(gray, (5, 5), 0) - gray)
        
        # Dynamic range
        dynamic_range = np.max(gray) - np.min(gray)
        
        return {
            "contrast": float(contrast),
            "brightness": float(brightness),
            "sharpness": float(sharpness),
            "noise_level": float(noise_level),
            "dynamic_range": float(dynamic_range),
            "overall_quality": float((contrast + sharpness - noise_level) / 3)
        }

    async def _perform_segmentation(self, image: np.ndarray, image_type: str) -> Dict[str, Any]:
        """AI-powered medical image segmentation"""
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        if image_type.lower() in ["x-ray", "chest"]:
            return self._segment_chest_xray(gray)
        elif image_type.lower() in ["ct", "mri"]:
            return self._segment_cross_sectional(gray)
        else:
            return self._generic_segmentation(gray)

    def _segment_chest_xray(self, image: np.ndarray) -> Dict[str, Any]:
        """Specialized chest X-ray segmentation"""
        # Lung field detection
        _, binary = cv2.threshold(image, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        contours, _ = cv2.findContours(binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        # Find largest contours (likely lung fields)
        contours = sorted(contours, key=cv2.contourArea, reverse=True)[:3]
        
        regions = []
        for i, contour in enumerate(contours):
            area = cv2.contourArea(contour)
            if area > 1000:  # Filter small regions
                x, y, w, h = cv2.boundingRect(contour)
                regions.append({
                    "region_id": i,
                    "type": "lung_field" if i < 2 else "cardiac_shadow",
                    "area": int(area),
                    "bounding_box": {"x": int(x), "y": int(y), "width": int(w), "height": int(h)},
                    "confidence": 0.85 + (0.1 * (1 - i/len(contours)))
                })
        
        return {
            "method": "chest_xray_segmentation",
            "regions_detected": len(regions),
            "regions": regions,
            "lung_area_ratio": sum(r["area"] for r in regions[:2]) / (image.shape[0] * image.shape[1])
        }

    def _segment_cross_sectional(self, image: np.ndarray) -> Dict[str, Any]:
        """CT/MRI segmentation"""
        # Apply adaptive thresholding for better tissue contrast
        adaptive_thresh = cv2.adaptiveThreshold(image, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 11, 2)
        
        # Find contours
        contours, _ = cv2.findContours(adaptive_thresh, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)
        
        regions = []
        for i, contour in enumerate(contours[:5]):  # Top 5 regions
            area = cv2.contourArea(contour)
            if area > 500:
                x, y, w, h = cv2.boundingRect(contour)
                regions.append({
                    "region_id": i,
                    "type": "tissue_region",
                    "area": int(area),
                    "bounding_box": {"x": int(x), "y": int(y), "width": int(w), "height": int(h)}
                })
        
        return {
            "method": "cross_sectional_segmentation",
            "regions_detected": len(regions),
            "regions": regions
        }

    def _generic_segmentation(self, image: np.ndarray) -> Dict[str, Any]:
        """Generic medical image segmentation"""
        # Use watershed algorithm
        _, binary = cv2.threshold(image, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
        
        # Noise removal
        kernel = np.ones((3,3), np.uint8)
        opening = cv2.morphologyEx(binary, cv2.MORPH_OPEN, kernel, iterations=2)
        
        # Find contours
        contours, _ = cv2.findContours(opening, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        return {
            "method": "generic_segmentation",
            "regions_detected": len(contours),
            "total_segmented_area": sum(cv2.contourArea(c) for c in contours)
        }

    async def _detect_abnormalities_gpt4v(self, image_path: str, image_type: str, patient_context: Dict) -> List[Dict[str, Any]]:
        """Use GPT-4V for advanced abnormality detection"""
        try:
            with open(image_path, "rb") as image_file:
                import base64
                base64_image = base64.b64encode(image_file.read()).decode('utf-8')
                
                prompt = f"""
                Analyze this {image_type} medical image for a {patient_context.get('age', 'unknown age')} year old {patient_context.get('gender', 'patient')}.
                
                Patient history: {patient_context.get('medical_history', 'No significant history')}
                
                Please identify:
                1. Any abnormalities or pathological findings
                2. Normal anatomical structures
                3. Image quality issues
                4. Recommendations for further imaging or clinical correlation
                
                Provide response in JSON format with findings, confidence scores, and clinical significance.
                """
                
                response = await openai.ChatCompletion.acreate(
                    model="gpt-4-vision-preview",
                    messages=[{
                        "role": "user",
                        "content": [
                            {"type": "text", "text": prompt},
                            {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{base64_image}"}}
                        ]
                    }],
                    max_tokens=1000
                )
                
                content = response.choices[0].message.content
                # Try to parse JSON response
                try:
                    return json.loads(content)
                except:
                    # If not JSON, create structured response
                    return [{
                        "finding": "GPT-4V Analysis",
                        "description": content,
                        "confidence": 0.8,
                        "clinical_significance": "moderate"
                    }]
                    
        except Exception as e:
            return [{
                "finding": "Analysis Error",
                "description": f"Could not complete GPT-4V analysis: {str(e)}",
                "confidence": 0.0,
                "clinical_significance": "unknown"
            }]

    def _analyze_anatomy(self, image: np.ndarray, image_type: str) -> Dict[str, Any]:
        """Anatomical structure analysis"""
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Edge detection for anatomical boundaries
        edges = cv2.Canny(gray, 50, 150)
        
        # Hough line detection for linear structures
        lines = cv2.HoughLinesP(edges, 1, np.pi/180, threshold=100, minLineLength=50, maxLineGap=10)
        
        anatomical_features = {
            "edge_density": float(np.sum(edges > 0) / edges.size),
            "linear_structures": len(lines) if lines is not None else 0,
            "tissue_contrast": float(np.std(gray)),
            "symmetry_score": self._calculate_symmetry(gray)
        }
        
        return anatomical_features

    def _calculate_symmetry(self, image: np.ndarray) -> float:
        """Calculate bilateral symmetry (useful for chest X-rays)"""
        h, w = image.shape
        left_half = image[:, :w//2]
        right_half = cv2.flip(image[:, w//2:], 1)
        
        # Resize to match if needed
        min_width = min(left_half.shape[1], right_half.shape[1])
        left_half = left_half[:, :min_width]
        right_half = right_half[:, :min_width]
        
        # Calculate correlation
        correlation = cv2.matchTemplate(left_half, right_half, cv2.TM_CCOEFF_NORMED)[0, 0]
        return float(max(0, correlation))

    def _calculate_confidence(self, quality_metrics: Dict, abnormalities: List) -> float:
        """Calculate overall analysis confidence"""
        quality_score = min(1.0, quality_metrics.get("overall_quality", 0) / 100)
        
        if abnormalities and isinstance(abnormalities, list):
            avg_confidence = sum(a.get("confidence", 0) for a in abnormalities) / len(abnormalities)
        else:
            avg_confidence = 0.5
        
        return float((quality_score + avg_confidence) / 2)

    def _generate_clinical_recommendations(self, abnormalities: List, patient_context: Dict) -> List[str]:
        """Generate clinical recommendations based on findings"""
        recommendations = []
        
        if not abnormalities or len(abnormalities) == 0:
            recommendations.append("No significant abnormalities detected")
            recommendations.append("Routine follow-up as clinically indicated")
            return recommendations
        
        for finding in abnormalities:
            if isinstance(finding, dict):
                confidence = finding.get("confidence", 0)
                significance = finding.get("clinical_significance", "unknown")
                
                if confidence > 0.8 and significance == "high":
                    recommendations.append("Urgent clinical correlation recommended")
                    recommendations.append("Consider additional imaging studies")
                elif confidence > 0.6:
                    recommendations.append("Clinical correlation advised")
                    recommendations.append("Follow-up imaging may be warranted")
                else:
                    recommendations.append("Findings of uncertain significance")
                    recommendations.append("Consider repeat imaging if clinically indicated")
        
        # Add patient-specific recommendations
        age = patient_context.get("age", 0)
        if age > 65:
            recommendations.append("Age-related changes may be present")
        
        return list(set(recommendations))  # Remove duplicates

    async def generate_medical_report(self, patient_data: Dict, analysis_results: List[Dict], literature_context: str = "") -> Dict[str, str]:
        """Generate comprehensive medical report using AI"""
        
        # Prepare comprehensive prompt
        findings_summary = self._summarize_findings(analysis_results)
        
        prompt = f"""
        Generate a professional medical imaging report based on the following information:
        
        PATIENT INFORMATION:
        - Name: {patient_data.get('name', 'Patient')}
        - Age: {patient_data.get('age', 'Unknown')}
        - Gender: {patient_data.get('gender', 'Unknown')}
        - Medical History: {patient_data.get('medical_history', 'No significant history provided')}
        
        IMAGING FINDINGS:
        {findings_summary}
        
        RELEVANT LITERATURE:
        {literature_context}
        
        Please provide a structured report with the following sections:
        1. CLINICAL HISTORY
        2. TECHNIQUE
        3. FINDINGS
        4. IMPRESSION
        5. RECOMMENDATIONS
        
        Use appropriate medical terminology and maintain professional formatting.
        """
        
        try:
            response = await openai.ChatCompletion.acreate(
                model="gpt-4",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=1500,
                temperature=0.3
            )
            
            content = response.choices[0].message.content
            
            # Parse the structured response
            sections = self._parse_report_sections(content)
            
            return {
                "clinical_history": sections.get("clinical_history", ""),
                "technique": sections.get("technique", ""),
                "findings": sections.get("findings", ""),
                "impression": sections.get("impression", ""),
                "recommendations": sections.get("recommendations", ""),
                "full_report": content,
                "generated_at": datetime.now().isoformat(),
                "ai_generated": True
            }
            
        except Exception as e:
            return {
                "error": f"Report generation failed: {str(e)}",
                "clinical_history": "Unable to generate",
                "technique": "Standard imaging protocol",
                "findings": "AI analysis unavailable",
                "impression": "Manual review required",
                "recommendations": "Clinical correlation advised",
                "full_report": "Automated report generation encountered an error. Manual review and reporting required.",
                "generated_at": datetime.now().isoformat(),
                "ai_generated": False
            }

    def _summarize_findings(self, analysis_results: List[Dict]) -> str:
        """Summarize analysis results for report generation"""
        summary = []
        
        for result in analysis_results:
            if "abnormalities" in result:
                for abnormality in result["abnormalities"]:
                    if isinstance(abnormality, dict):
                        finding = abnormality.get("finding", "Unknown finding")
                        confidence = abnormality.get("confidence", 0)
                        summary.append(f"- {finding} (Confidence: {confidence:.1%})")
            
            if "quality_assessment" in result:
                quality = result["quality_assessment"]
                summary.append(f"- Image quality: {quality.get('overall_quality', 0):.1f}/100")
        
        return "\n".join(summary) if summary else "No significant findings detected"

    def _parse_report_sections(self, content: str) -> Dict[str, str]:
        """Parse structured report sections from AI response"""
        sections = {}
        current_section = None
        current_content = []
        
        lines = content.split('\n')
        
        section_headers = {
            "CLINICAL HISTORY": "clinical_history",
            "TECHNIQUE": "technique", 
            "FINDINGS": "findings",
            "IMPRESSION": "impression",
            "RECOMMENDATIONS": "recommendations"
        }
        
        for line in lines:
            line = line.strip()
            
            # Check if line is a section header
            header_found = False
            for header, key in section_headers.items():
                if header in line.upper():
                    # Save previous section
                    if current_section and current_content:
                        sections[current_section] = '\n'.join(current_content).strip()
                    
                    # Start new section
                    current_section = key
                    current_content = []
                    header_found = True
                    break
            
            if not header_found and current_section:
                current_content.append(line)
        
        # Save last section
        if current_section and current_content:
            sections[current_section] = '\n'.join(current_content).strip()
        
        return sections

    # RAG System Methods
    def add_literature_to_rag(self, title: str, abstract: str, authors: str, journal: str, doi: str = "") -> str:
        """Add medical literature to RAG system"""
        text = f"{title} {abstract}"
        embedding = self.embedding_model.encode(text)
        
        doc_id = f"lit_{len(self.literature_collection.get()['ids']) + 1}"
        
        self.literature_collection.add(
            embeddings=[embedding.tolist()],
            documents=[text],
            metadatas=[{
                "title": title,
                "authors": authors,
                "journal": journal,
                "doi": doi,
                "added_date": datetime.now().isoformat()
            }],
            ids=[doc_id]
        )
        
        return doc_id

    def search_literature(self, query: str, n_results: int = 5) -> List[Dict]:
        """Search medical literature using RAG"""
        try:
            query_embedding = self.embedding_model.encode(query)
            results = self.literature_collection.query(
                query_embeddings=[query_embedding.tolist()],
                n_results=n_results
            )
            
            literature_context = []
            if results['documents'] and len(results['documents']) > 0:
                for i, doc in enumerate(results['documents'][0]):
                    metadata = results['metadatas'][0][i] if results['metadatas'] else {}
                    distance = results['distances'][0][i] if results['distances'] else 1.0
                    
                    literature_context.append({
                        "title": metadata.get('title', 'Unknown'),
                        "authors": metadata.get('authors', 'Unknown'),
                        "journal": metadata.get('journal', 'Unknown'),
                        "doi": metadata.get('doi', ''),
                        "relevance_score": float(1 - distance),  # Convert distance to relevance
                        "content": doc[:500] + "..." if len(doc) > 500 else doc
                    })
            
            return literature_context
            
        except Exception as e:
            return [{
                "title": "Literature Search Error",
                "authors": "System",
                "journal": "Error Log",
                "doi": "",
                "relevance_score": 0.0,
                "content": f"Literature search failed: {str(e)}"
            }]

# Global AI engine instance
ai_engine = MedicalAIEngine()