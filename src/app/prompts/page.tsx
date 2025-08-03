"use client";

import { useState } from "react";
import { PaperAirplaneIcon } from "@heroicons/react/24/outline";

export default function Prompts() {
  const [prompt, setPrompt] = useState("");
  const [sqlQuery, setSqlQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setError("Please enter a prompt");
      return;
    }

    setIsLoading(true);
    setError("");
    setSqlQuery("");

    try {
      const response = await fetch("http://localhost:8000/generate-sql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ business_logic: prompt }),
      });

      const data = await response.json();
      if (response.ok) {
        setSqlQuery(data.sql_query);
      } else {
        setError("Error generating SQL: " + (data.message || "Unknown error"));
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

  return (
    <div className="max-w-3xl mx-auto h-screen flex flex-col">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 flex-1 flex flex-col">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          Generate SQL Query
        </h1>
        {sqlQuery && (
          <div className="flex-1 overflow-y-auto">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Generated SQL Query
            </h2>
            <pre className="bg-gray-100 dark:bg-gray-900 p-4 rounded-md overflow-x-auto text-sm font-mono text-gray-800 dark:text-gray-200">
              {sqlQuery}
            </pre>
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
                placeholder="e.g., I want to get all the methane data from 2025-07-01 to 2025-08-30 with all sensor stations joined please and also group it and give me the count of the data, min, max and sum of lgd_methane"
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
