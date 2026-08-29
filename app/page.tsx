"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CollegeCard from "@/components/college-card";

type College = {
  id: string;
  name: string;
  location: string;
  fees: number;
  rating: number;
  overview: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export default function Home() {
  const router = useRouter();

  const [colleges, setColleges] = useState<College[]>([]);
  const [pagination, setPagination] =
    useState<Pagination | null>(null);

  // -----------------------------------------
  // Compare colleges
  // -----------------------------------------
  const [compareColleges, setCompareColleges] =
    useState<string[]>([]);

  // -----------------------------------------
  // Search & Filters
  // -----------------------------------------
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [minFees, setMinFees] = useState("");
  const [maxFees, setMaxFees] = useState("");
  const [minRating, setMinRating] = useState("");

  // -----------------------------------------
  // Pagination
  // -----------------------------------------
  const [page, setPage] = useState(1);

  // -----------------------------------------
  // Loading & Error
  // -----------------------------------------
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // -----------------------------------------
  // Handle Compare Selection
  // -----------------------------------------
  function handleCompareChange(collegeId: string) {
    setCompareColleges((previous) => {
      // Remove if already selected
      if (previous.includes(collegeId)) {
        return previous.filter(
          (id) => id !== collegeId
        );
      }

      // Maximum 3 colleges
      if (previous.length >= 3) {
        alert(
          "You can compare maximum 3 colleges."
        );

        return previous;
      }

      // Add college
      return [...previous, collegeId];
    });
  }

  // -----------------------------------------
  // Compare Selected Colleges
  // -----------------------------------------
  function handleCompare() {
    if (compareColleges.length < 2) {
      alert(
        "Please select at least 2 colleges to compare."
      );

      return;
    }

    router.push(
      `/compare?ids=${compareColleges.join(",")}`
    );
  }

  // -----------------------------------------
  // Fetch Colleges
  // -----------------------------------------
  async function fetchColleges() {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      // Search
      if (search.trim()) {
        params.set(
          "search",
          search.trim()
        );
      }

      // Location
      if (location.trim()) {
        params.set(
          "location",
          location.trim()
        );
      }

      // Minimum Fees
      if (minFees) {
        params.set(
          "minFees",
          minFees
        );
      }

      // Maximum Fees
      if (maxFees) {
        params.set(
          "maxFees",
          maxFees
        );
      }

      // Minimum Rating
      if (minRating) {
        params.set(
          "minRating",
          minRating
        );
      }

      // Pagination
      params.set(
        "page",
        page.toString()
      );

      params.set(
        "limit",
        "6"
      );

      const response = await fetch(
        `/api/colleges?${params.toString()}`,
        {
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to fetch colleges"
        );
      }

      const result =
        await response.json();

      if (
        !result.success &&
        !result.data
      ) {
        throw new Error(
          result.message ||
            "Failed to fetch colleges"
        );
      }

      setColleges(
        Array.isArray(result.data)
          ? result.data
          : []
      );

      setPagination(
        result.pagination || null
      );
    } catch (error) {
      console.error(
        "Fetch colleges error:",
        error
      );

      setError(
        "Unable to load colleges"
      );
    } finally {
      setLoading(false);
    }
  }

  // -----------------------------------------
  // Fetch when page changes
  // -----------------------------------------
  useEffect(() => {
    fetchColleges();
  }, [page]);

  // -----------------------------------------
  // Search
  // -----------------------------------------
  function handleSearch() {
    if (page === 1) {
      fetchColleges();
    } else {
      setPage(1);
    }
  }

  // -----------------------------------------
  // Clear Filters
  // -----------------------------------------
  function handleClearFilters() {
    setSearch("");
    setLocation("");
    setMinFees("");
    setMaxFees("");
    setMinRating("");

    // Clear comparison selection
    setCompareColleges([]);

    if (page === 1) {
      // Fetch without filters
      setTimeout(() => {
        fetchColleges();
      }, 0);
    } else {
      setPage(1);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <section className="mx-auto max-w-7xl px-6 py-12">

        {/* =========================================
            PAGE HEADER
        ========================================= */}
        <div className="mb-8">
          <div className="mb-3 inline-flex rounded-full bg-blue-100 px-4 py-2 text-sm font-bold text-blue-700">
            🎓 College Finder
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-gray-950 sm:text-5xl">
            Find Your Perfect College
          </h1>

          <p className="mt-3 max-w-2xl text-lg text-gray-600">
            Search, save and compare colleges
            based on fees, location and ratings.
          </p>
        </div>

        {/* =========================================
            COMPARE SELECTION BAR
        ========================================= */}
        {compareColleges.length > 0 && (
          <div className="mb-8 rounded-2xl border border-blue-200 bg-blue-50 p-5 shadow-sm">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              {/* Left */}
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl">
                    ⚖️
                  </span>

                  <p className="font-extrabold text-gray-950">
                    {compareColleges.length} college
                    {compareColleges.length > 1
                      ? "s"
                      : ""}{" "}
                    selected
                  </p>
                </div>

                <p className="mt-1 text-sm text-gray-600">
                  Select 2 or 3 colleges to
                  compare.
                </p>
              </div>

              {/* Right */}
              <div className="flex flex-wrap gap-3">

                <button
                  type="button"
                  onClick={() =>
                    setCompareColleges([])
                  }
                  className="rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-100"
                >
                  Clear Selection
                </button>

                <button
                  type="button"
                  onClick={handleCompare}
                  disabled={
                    compareColleges.length < 2
                  }
                  className="rounded-xl bg-black px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Compare Selected
                  {compareColleges.length >= 2 &&
                    " →"}
                </button>

              </div>
            </div>
          </div>
        )}

        {/* =========================================
            SEARCH & FILTERS
        ========================================= */}
        <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

          {/* Search */}
          <div className="mb-5">
            <label className="mb-2 block text-sm font-bold text-gray-700">
              Search College
            </label>

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearch();
                }
              }}
              placeholder="Search by college name..."
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
            />
          </div>

          {/* Filters */}
          <div className="grid gap-4 md:grid-cols-4">

            {/* Location */}
            <div>
              <label className="mb-2 block text-sm font-bold text-gray-700">
                Location
              </label>

              <input
                type="text"
                value={location}
                onChange={(e) =>
                  setLocation(e.target.value)
                }
                placeholder="e.g. Noida"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
              />
            </div>

            {/* Minimum Fees */}
            <div>
              <label className="mb-2 block text-sm font-bold text-gray-700">
                Minimum Fees
              </label>

              <input
                type="number"
                value={minFees}
                onChange={(e) =>
                  setMinFees(e.target.value)
                }
                placeholder="₹100000"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
              />
            </div>

            {/* Maximum Fees */}
            <div>
              <label className="mb-2 block text-sm font-bold text-gray-700">
                Maximum Fees
              </label>

              <input
                type="number"
                value={maxFees}
                onChange={(e) =>
                  setMaxFees(e.target.value)
                }
                placeholder="₹300000"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
              />
            </div>

            {/* Rating */}
            <div>
              <label className="mb-2 block text-sm font-bold text-gray-700">
                Minimum Rating
              </label>

              <select
                value={minRating}
                onChange={(e) =>
                  setMinRating(e.target.value)
                }
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-black focus:ring-2 focus:ring-gray-200"
              >
                <option value="">
                  Any rating
                </option>

                <option value="3">
                  3+
                </option>

                <option value="3.5">
                  3.5+
                </option>

                <option value="4">
                  4+
                </option>

                <option value="4.5">
                  4.5+
                </option>
              </select>
            </div>
          </div>

          {/* Filter Buttons */}
          <div className="mt-5 flex flex-wrap gap-3">

            <button
              type="button"
              onClick={handleSearch}
              disabled={loading}
              className="rounded-xl bg-black px-7 py-3 font-bold text-white shadow-sm transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              🔍 Search
            </button>

            <button
              type="button"
              onClick={handleClearFilters}
              disabled={loading}
              className="rounded-xl border border-gray-300 bg-white px-7 py-3 font-bold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear Filters
            </button>

          </div>
        </div>

        {/* =========================================
            RESULTS COUNT
        ========================================= */}
        {!loading && pagination && (
          <div className="mb-5 flex items-center justify-between">

            <p className="text-sm font-medium text-gray-600">
              Showing{" "}
              <span className="font-bold text-gray-900">
                {colleges.length}
              </span>{" "}
              of{" "}
              <span className="font-bold text-gray-900">
                {pagination.total}
              </span>{" "}
              colleges
            </p>

            {compareColleges.length > 0 && (
              <p className="hidden text-sm font-bold text-blue-600 sm:block">
                {compareColleges.length}/3
                selected for comparison
              </p>
            )}

          </div>
        )}

        {/* =========================================
            LOADING
        ========================================= */}
        {loading && (
          <div className="rounded-2xl bg-white py-20 text-center shadow-sm">

            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

            <p className="font-medium text-gray-600">
              Loading colleges...
            </p>
          </div>
        )}

        {/* =========================================
            ERROR
        ========================================= */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">

            <div className="text-4xl">
              ⚠️
            </div>

            <h2 className="mt-3 text-xl font-bold text-red-800">
              Unable to load colleges
            </h2>

            <p className="mt-2 text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchColleges}
              className="mt-5 rounded-xl bg-black px-6 py-3 font-bold text-white hover:bg-gray-800"
            >
              Try Again
            </button>
          </div>
        )}

        {/* =========================================
            EMPTY STATE
        ========================================= */}
        {!loading &&
          !error &&
          colleges.length === 0 && (
            <div className="rounded-2xl bg-white p-14 text-center shadow-sm">

              <div className="text-5xl">
                🎓
              </div>

              <h2 className="mt-5 text-2xl font-extrabold text-gray-900">
                No colleges found
              </h2>

              <p className="mx-auto mt-2 max-w-md text-gray-500">
                Try changing your search or
                filters to find more colleges.
              </p>

              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-6 rounded-xl bg-black px-6 py-3 font-bold text-white hover:bg-gray-800"
              >
                Clear Filters
              </button>
            </div>
          )}

        {/* =========================================
            COLLEGE CARDS
        ========================================= */}
        {!loading &&
          !error &&
          colleges.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

              {colleges.map((college) => (
                <CollegeCard
                  key={college.id}
                  college={college}
                  isCompared={compareColleges.includes(
                    college.id
                  )}
                  onCompareChange={handleCompareChange}
                />
              ))}

            </div>
          )}

        {/* =========================================
            PAGINATION
        ========================================= */}
        {!loading &&
          pagination &&
          pagination.totalPages > 1 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">

              <button
                type="button"
                disabled={
                  !pagination.hasPreviousPage
                }
                onClick={() =>
                  setPage(
                    (current) =>
                      current - 1
                  )
                }
                className="rounded-xl border border-gray-300 bg-white px-5 py-3 font-bold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ← Previous
              </button>

              <div className="rounded-xl bg-white px-5 py-3 text-sm font-bold shadow-sm">
                Page{" "}
                {pagination.page} of{" "}
                {pagination.totalPages}
              </div>

              <button
                type="button"
                disabled={
                  !pagination.hasNextPage
                }
                onClick={() =>
                  setPage(
                    (current) =>
                      current + 1
                  )
                }
                className="rounded-xl border border-gray-300 bg-white px-5 py-3 font-bold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next →
              </button>

            </div>
          )}

      </section>
    </main>
  );
}