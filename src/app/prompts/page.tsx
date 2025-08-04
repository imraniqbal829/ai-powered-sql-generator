"use client";

import { useState } from "react";
import {
  PaperAirplaneIcon,
  ClipboardDocumentIcon,
} from "@heroicons/react/24/outline";

export default function Prompts() {
  const [prompt, setPrompt] = useState("");
  const [sqlQuery, setSqlQuery] = useState("");
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setError("Please enter a prompt");
      return;
    }

    setIsLoading(true);
    setError("");
    setSqlQuery("");
    setData([]);
    setCopied(false);

    try {
      const response = await fetch(
        "http://localhost:8000/generate-and-execute",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ business_logic: prompt }),
        }
      );

      const result = await response.json();
      if (response.ok) {
        setSqlQuery(result.sql_query);
        setData(result.data || []);
      } else {
        setError(
          "Error generating SQL: " + (result.message || "Unknown error")
        );
      }
    } catch (err) {
      setError("Error generating SQL: " + (err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(sqlQuery).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Reset after 2 seconds
    });
  };

  // Extract column headers dynamically from the first data object (if data exists)
  const columns = data.length > 0 ? Object.keys(data[0]) : [];

  return (
    <div className="max-w-5xl mx-auto h-screen flex flex-col">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 flex-1 flex flex-col">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          Generate SQL Query
        </h1>
        {(sqlQuery || data.length > 0) && (
          <div className="flex-1 overflow-y-auto">
            {sqlQuery && (
              <>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Generated SQL Query
                  </h2>
                  <button
                    onClick={handleCopy}
                    className="p-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 relative"
                    title="Copy to clipboard"
                  >
                    <ClipboardDocumentIcon className="w-5 h-5" />
                    {copied && (
                      <span className="absolute top-0 right-0 mt-8 mr-2 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-800 text-xs px-2 py-1 rounded">
                        Copied!
                      </span>
                    )}
                  </button>
                </div>
                <pre className="bg-gray-100 dark:bg-gray-900 p-4 rounded-md overflow-x-auto text-sm font-mono text-gray-800 dark:text-gray-200 mb-6">
                  {sqlQuery}
                </pre>
              </>
            )}
            {data.length > 0 && (
              <>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Query Results
                </h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-900">
                      <tr>
                        {columns.map((column) => (
                          <th
                            key={column}
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
                          >
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                      {data.map((row, index) => (
                        <tr key={index}>
                          {columns.map((column) => (
                            <td
                              key={`${index}-${column}`}
                              className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100"
                            >
                              {row[column]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
        {isLoading && (
          <div className="flex justify-center items-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        )}
        <form onSubmit={handleSubmit} className="mt-auto space-y-4">
          <div>
            <label
              htmlFor="prompt"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Enter your prompt
            </label>
            <div className="mt-1 relative">
              <textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask your question here"
                className="w-full p-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y min-h-[100px]"
                rows={4}
              />
              <button
                type="submit"
                disabled={isLoading}
                className="absolute right-2 bottom-2 p-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Send prompt"
              >
                <PaperAirplaneIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          )}
        </form>
      </div>
    </div>
  );
}
