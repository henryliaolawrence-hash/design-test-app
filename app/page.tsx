"use client";

import { useState } from "react";

export default function Home() {
  const [selected, setSelected] = useState<number | null>(null);

  const designs = ["Design A", "Design B", "Design C"];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-10">
      <h1 className="text-3xl font-bold mb-4">
        Tempeh Packaging Test
      </h1>

      <p className="text-gray-600 mb-8">
        If you saw these on Amazon, which would you buy?
      </p>

      <div className="flex gap-6">
        {designs.map((design, index) => (
          <div
            key={index}
            onClick={() => setSelected(index)}
            className={`w-40 h-40 flex items-center justify-center rounded-lg shadow-md cursor-pointer transition border-2 ${
              selected === index
                ? "border-blue-600 bg-blue-50"
                : "border-gray-200 bg-white hover:shadow-lg"
            }`}
          >
            {design}
          </div>
        ))}
      </div>

      {selected !== null && (
        <p className="mt-6 text-blue-600 font-medium">
          You selected: {designs[selected]}
        </p>
      )}
    </div>
  );
}