import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="p-10">
      <h1 className="text-4xl font-bold mb-8">Welcome, student!</h1>
      <div className="grid grid-cols-3 gap-8">
        <Link to="/patients">
          <div className="bg-white shadow-lg rounded-xl p-6 border-2 border-indigo-400 cursor-pointer hover:bg-indigo-50 transition">
            <h2 className="text-xl font-bold mb-2 text-indigo-700">
              Manage Patients
            </h2>
            <div className="text-gray-700 text-sm mb-2">
              View, add, edit, and delete patient records. Full CRUD functionality.
            </div>
          </div>
        </Link>
        <div className="bg-white shadow-lg rounded-xl p-6 opacity-50 cursor-not-allowed">
          <h2 className="text-xl font-bold mb-2 text-purple-700">
            Medical Images
          </h2>
          <div className="text-gray-700 text-sm mb-2">
            Upload/manage X-rays, CT scans, and MRI images.
            <br /><span className="italic text-gray-400">Coming soon...</span>
          </div>
        </div>
        <div className="bg-white shadow-lg rounded-xl p-6 opacity-50 cursor-not-allowed">
          <h2 className="text-xl font-bold mb-2 text-orange-700">
            Reports
          </h2>
          <div className="text-gray-700 text-sm mb-2">
            Generate/export detailed medical reports.<br />
            <span className="italic text-gray-400">Coming soon...</span>
          </div>
        </div>
        <div className="bg-white shadow-lg rounded-xl p-6 mt-3 opacity-50 cursor-not-allowed">
          <h2 className="text-xl font-bold mb-2 text-pink-500">
            AI Analysis
          </h2>
          <div className="text-gray-700 text-sm">
            AI-powered medical image analysis.<br />
            <span className="italic text-gray-400">Coming soon...</span>
          </div>
        </div>
      </div>
    </div>
  );
}
