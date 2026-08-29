"use client";

// import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

type Course = {
  id: string;
  name: string;
};

type Placement = {
  id: string;
  year: number;
  averagePackage: number;
  highestPackage: number;
};

type College = {
  id: string;
  name: string;
  location: string;
  fees: number;
  rating: number;
  overview: string;
  courses: Course[];
  placements: Placement[];
};

function ComparePageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  // -----------------------------------------
  // Fetch selected colleges
  // -----------------------------------------
  useEffect(() => {
    async function fetchColleges() {
      try {
        setLoading(true);
        setError("");

        const idsParam = searchParams.get("ids");

        if (!idsParam) {
          setError("No colleges selected for comparison.");
          return;
        }

        // Remove duplicate IDs
        const ids = Array.from(
          new Set(
            idsParam
              .split(",")
              .map((id) => id.trim())
              .filter(Boolean)
          )
        );

        if (ids.length < 2) {
          setError(
            "Please select at least 2 colleges to compare."
          );
          return;
        }

        if (ids.length > 3) {
          setError(
            "You can compare a maximum of 3 colleges."
          );
          return;
        }

        const results = await Promise.all(
          ids.map(async (id) => {
            try {
              const response = await fetch(
                `/api/colleges/${id}`,
                {
                  cache: "no-store",
                }
              );

              const result = await response.json();

              if (!response.ok || !result.success) {
                return null;
              }

              return result.data as College;
            } catch (error) {
              console.error(
                `Failed to fetch college ${id}:`,
                error
              );

              return null;
            }
          })
        );

        const validColleges = results.filter(
          (college): college is College =>
            college !== null
        );

        if (validColleges.length < 2) {
          setError(
            "Unable to load enough colleges for comparison."
          );
          return;
        }

        setColleges(validColleges);
      } catch (error) {
        console.error(
          "Comparison fetch error:",
          error
        );

        setError(
          "Unable to load comparison. Please try again."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchColleges();
  }, [searchParams]);

  // -----------------------------------------
  // Save comparison
  // -----------------------------------------
  async function handleSaveComparison() {
    if (colleges.length < 2) {
      setSaveError(
        "You need at least 2 colleges to save a comparison."
      );
      return;
    }

    try {
      setSaving(true);
      setSaveMessage("");
      setSaveError("");

      const collegeIds = colleges.map(
        (college) => college.id
      );

      const response = await fetch(
        "/api/saved-comparisons",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            collegeIds,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (response.status === 401) {
          setSaveError(
            "Please login to save your comparison."
          );
          return;
        }

        setSaveError(
          result.message ||
          "Failed to save comparison."
        );
        return;
      }

      setSaveMessage(
        "Comparison saved successfully! ✅"
      );
    } catch (error) {
      console.error(
        "Save comparison error:",
        error
      );

      setSaveError(
        "Unable to save comparison."
      );
    } finally {
      setSaving(false);
    }
  }

  // -----------------------------------------
  // Loading
  // -----------------------------------------
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-6">
        <div className="rounded-2xl bg-white px-10 py-12 text-center shadow-sm">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

          <p className="mt-5 text-lg font-semibold text-gray-800">
            Loading comparison...
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Fetching selected colleges
          </p>
        </div>
      </main>
    );
  }

  // -----------------------------------------
  // Error / No colleges
  // -----------------------------------------
  if (error || colleges.length < 2) {
    return (
      <main className="min-h-screen bg-gray-50 px-6 py-12">
        <div className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">

          {/* Error Icon */}
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl">
            ⚠️
          </div>

          {/* Title */}
          <h1 className="mt-5 text-2xl font-extrabold text-gray-900">
            Unable to Compare Colleges
          </h1>

          {/* Error Message */}
          <p className="mt-3 text-gray-500">
            {error ||
              "Please select at least 2 colleges to compare."}
          </p>

          {/* Actions */}
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">

            {/* Back to Colleges */}
            <button
              onClick={() => router.push("/")}
              className="rounded-xl bg-black px-6 py-3 font-bold text-white transition hover:bg-gray-800"
            >
              ← Back to Colleges
            </button>

            {/* View Saved Comparisons */}
            <button
              onClick={() =>
                router.push("/saved-comparisons")
              }
              className="rounded-xl border border-gray-300 bg-white px-6 py-3 font-bold text-gray-800 transition hover:bg-gray-50"
            >
              📋 View Saved Comparisons
            </button>

          </div>

        </div>
      </main>
    );
  }

  // -----------------------------------------
  // Latest placement helper
  // -----------------------------------------
  function getLatestPlacement(
    college: College
  ) {
    if (!college.placements?.length) {
      return null;
    }

    return [...college.placements].sort(
      (a, b) => b.year - a.year
    )[0];
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* ===================================== */}
        {/* Header */}
        {/* ===================================== */}

        <div className="mb-8">

          <button
            onClick={() => router.back()}
            className="mb-5 text-sm font-semibold text-gray-600 transition hover:text-black"
          >
            ← Back
          </button>

          <div className="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-8">

            <div>
              <div className="mb-3 inline-flex rounded-full bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">
                📊 College Comparison
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-gray-950 sm:text-4xl">
                Compare Colleges
              </h1>

              <p className="mt-2 text-gray-600">
                Compare {colleges.length} colleges
                side by side and choose the one
                that suits you best.
              </p>
            </div>

            {/* Comparison Actions */}
            <div className="flex flex-col gap-3 sm:flex-row">

              {/* View Saved Comparisons */}
              <button
                onClick={() =>
                  router.push("/saved-comparisons")
                }
                className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-medium text-gray-700 transition hover:bg-gray-50"
              >
                📋 View Saved Comparisons
              </button>

              {/* Save Current Comparison */}
              <button
                onClick={handleSaveComparison}
                disabled={saving || colleges.length < 2}
                className="rounded-lg bg-black px-5 py-3 font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : "💾 Save Comparison"}
              </button>

            </div>
          </div>

          {/* Messages */}

          {saveMessage && (
            <div className="mt-4 rounded-xl border border-green-200 bg-green-50 px-5 py-4 font-medium text-green-700">
              {saveMessage}
            </div>
          )}

          {saveError && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-5 py-4 font-medium text-red-700">
              {saveError}
            </div>
          )}
        </div>

        {/* ===================================== */}
        {/* College Names */}
        {/* ===================================== */}

        <div
          className={`mb-6 grid gap-4 ${colleges.length === 2
              ? "md:grid-cols-2"
              : "md:grid-cols-3"
            }`}
        >
          {colleges.map((college) => (
            <div
              key={college.id}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-xl font-extrabold text-gray-950">
                {college.name}
              </h2>

              <p className="mt-2 text-sm font-medium text-gray-500">
                📍 {college.location}
              </p>

              <button
                onClick={() =>
                  router.push(
                    `/colleges/${college.id}`
                  )
                }
                className="mt-4 text-sm font-bold text-blue-600 hover:text-blue-800"
              >
                View College →
              </button>
            </div>
          ))}
        </div>

        {/* ===================================== */}
        {/* Comparison Table */}
        {/* ===================================== */}

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          <div className="overflow-x-auto">

            <table className="min-w-full">

              {/* Header */}

              <thead>
                <tr className="border-b bg-gray-950 text-white">

                  <th className="sticky left-0 z-10 min-w-[160px] bg-gray-950 p-5 text-left text-sm font-bold">
                    Feature
                  </th>

                  {colleges.map((college) => (
                    <th
                      key={college.id}
                      className="min-w-[240px] p-5 text-left"
                    >
                      <div className="text-lg font-extrabold">
                        {college.name}
                      </div>

                      <div className="mt-1 text-sm font-normal text-gray-300">
                        {college.location}
                      </div>
                    </th>
                  ))}

                </tr>
              </thead>

              <tbody>

                {/* Fees */}

                <tr className="border-b">
                  <td className="sticky left-0 bg-white p-5 font-bold text-gray-900">
                    💰 Fees
                  </td>

                  {colleges.map((college) => (
                    <td
                      key={college.id}
                      className="p-5 font-semibold text-gray-800"
                    >
                      ₹
                      {college.fees.toLocaleString(
                        "en-IN"
                      )}
                    </td>
                  ))}
                </tr>

                {/* Rating */}

                <tr className="border-b bg-gray-50">
                  <td className="sticky left-0 bg-gray-50 p-5 font-bold text-gray-900">
                    ⭐ Rating
                  </td>

                  {colleges.map((college) => (
                    <td
                      key={college.id}
                      className="p-5 font-bold text-gray-800"
                    >
                      ⭐ {college.rating}
                    </td>
                  ))}
                </tr>

                {/* Courses */}

                <tr className="border-b align-top">
                  <td className="sticky left-0 bg-white p-5 font-bold text-gray-900">
                    🎓 Courses
                  </td>

                  {colleges.map((college) => (
                    <td
                      key={college.id}
                      className="p-5"
                    >
                      {college.courses?.length ? (
                        <ul className="space-y-2">
                          {college.courses.map(
                            (course) => (
                              <li
                                key={course.id}
                                className="text-sm text-gray-700"
                              >
                                <span className="mr-2 text-blue-600">
                                  •
                                </span>
                                {course.name}
                              </li>
                            )
                          )}
                        </ul>
                      ) : (
                        <span className="text-sm text-gray-400">
                          No course data
                        </span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Placement */}

                <tr className="border-b bg-gray-50 align-top">
                  <td className="sticky left-0 bg-gray-50 p-5 font-bold text-gray-900">
                    💼 Placement
                  </td>

                  {colleges.map((college) => {
                    const placement =
                      getLatestPlacement(
                        college
                      );

                    return (
                      <td
                        key={college.id}
                        className="p-5"
                      >
                        {placement ? (
                          <div className="space-y-2 text-sm text-gray-700">

                            <p>
                              <span className="font-bold">
                                Year:
                              </span>{" "}
                              {placement.year}
                            </p>

                            <p>
                              <span className="font-bold">
                                Average:
                              </span>{" "}
                              ₹
                              {placement.averagePackage.toLocaleString(
                                "en-IN"
                              )}
                            </p>

                            <p>
                              <span className="font-bold">
                                Highest:
                              </span>{" "}
                              ₹
                              {placement.highestPackage.toLocaleString(
                                "en-IN"
                              )}
                            </p>

                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">
                            No placement data
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>

                {/* Overview */}

                <tr className="align-top">
                  <td className="sticky left-0 bg-white p-5 font-bold text-gray-900">
                    📝 Overview
                  </td>

                  {colleges.map((college) => (
                    <td
                      key={college.id}
                      className="p-5 text-sm leading-6 text-gray-600"
                    >
                      {college.overview}
                    </td>
                  ))}
                </tr>

              </tbody>
            </table>

          </div>
        </div>

        {/* ===================================== */}
        {/* Bottom Actions */}
        {/* ===================================== */}

        <div className="mt-8 flex flex-col justify-between gap-4 rounded-2xl bg-white p-6 shadow-sm sm:flex-row sm:items-center">

          <div>
            <h2 className="font-bold text-gray-900">
              Need to compare different colleges?
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Go back and select another set of
              colleges.
            </p>
          </div>

          <button
            onClick={() => router.push("/")}
            className="rounded-xl border border-gray-300 px-6 py-3 font-bold text-gray-800 transition hover:bg-gray-50"
          >
            ← Choose Colleges
          </button>

        </div>

      </div>
    </main>
  );
}

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-gray-50">
          <div className="rounded-2xl bg-white px-10 py-12 text-center shadow-sm">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

            <p className="mt-5 text-lg font-semibold text-gray-800">
              Loading comparison...
            </p>
          </div>
        </main>
      }
    >
      <ComparePageContent />
    </Suspense>
  );
}