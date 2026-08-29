"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  id: string;
  name: string;
  email: string;
};

type College = {
  id: string;
  name: string;
  location: string;
  fees: number;
  rating: number;
};

type SavedCollege = {
  id: string;
  college: College;
  createdAt: string;
};

type Review = {
  id: string;
  rating: number;
  comment: string;
  college: {
    id: string;
    name: string;
  };
  createdAt: string;
};

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [savedColleges, setSavedColleges] = useState<SavedCollege[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [removingId, setRemovingId] = useState<string | null>(null);

  const [logoutLoading, setLogoutLoading] = useState(false);

  // -----------------------------------------
  // Review edit states
  // -----------------------------------------

  const [editingReviewId, setEditingReviewId] =
    useState<string | null>(null);

  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");

  const [editLoading, setEditLoading] = useState(false);

  const [deleteReviewId, setDeleteReviewId] =
    useState<string | null>(null);

  // -----------------------------------------
  // Load dashboard
  // -----------------------------------------

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        // -----------------------------
        // Get user
        // -----------------------------

        const userResponse = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store",
        });

        const userResult = await userResponse.json();

        if (!userResponse.ok || !userResult.success) {
          router.replace("/login");
          return;
        }

        setUser(userResult.data);

        // -----------------------------
        // Get saved colleges
        // -----------------------------

        const savedResponse = await fetch(
          "/api/saved-colleges",
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const savedResult = await savedResponse.json();

        if (
          savedResponse.ok &&
          savedResult.success
        ) {
          setSavedColleges(savedResult.data);
        }

        // -----------------------------
        // Get reviews
        // -----------------------------

        const reviewResponse = await fetch(
          "/api/reviews/me",
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const reviewResult =
          await reviewResponse.json();

        if (
          reviewResponse.ok &&
          reviewResult.success
        ) {
          setReviews(reviewResult.data);
        }
      } catch (error) {
        console.error(
          "Dashboard loading error:",
          error
        );

        setError("Unable to load dashboard");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  // -----------------------------------------
  // Remove saved college
  // -----------------------------------------

  async function handleRemove(
    collegeId: string
  ) {
    try {
      setRemovingId(collegeId);

      const response = await fetch(
        "/api/saved-colleges",
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            collegeId,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        alert(
          result.message ||
            "Failed to remove college"
        );

        return;
      }

      setSavedColleges((previous) =>
        previous.filter(
          (saved) =>
            saved.college.id !== collegeId
        )
      );
    } catch (error) {
      console.error(
        "Remove college error:",
        error
      );

      alert(
        "Something went wrong while removing the college."
      );
    } finally {
      setRemovingId(null);
    }
  }

  // -----------------------------------------
  // Logout
  // -----------------------------------------

  async function handleLogout() {
    try {
      setLogoutLoading(true);

      const response = await fetch(
        "/api/auth/logout",
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error(
        "Logout error:",
        error
      );

      alert("Unable to logout");
    } finally {
      setLogoutLoading(false);
    }
  }

  // -----------------------------------------
  // Compare college
  // -----------------------------------------

  function handleCompare(
    collegeId: string
  ) {
    router.push(
      `/compare?ids=${collegeId}`
    );
  }

  // -----------------------------------------
  // Start editing review
  // -----------------------------------------

  function handleEditReview(
    review: Review
  ) {
    setEditingReviewId(review.id);
    setEditRating(review.rating);
    setEditComment(review.comment);
  }

  // -----------------------------------------
  // Cancel editing
  // -----------------------------------------

  function handleCancelEdit() {
    setEditingReviewId(null);
    setEditRating(5);
    setEditComment("");
  }

  // -----------------------------------------
  // Update review
  // -----------------------------------------

  async function handleUpdateReview(
    reviewId: string
  ) {
    if (!editComment.trim()) {
      alert("Please write a comment.");
      return;
    }

    if (
      editComment.trim().length > 1000
    ) {
      alert(
        "Comment cannot exceed 1000 characters."
      );
      return;
    }

    try {
      setEditLoading(true);

      const response = await fetch(
        `/api/reviews/${reviewId}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            rating: editRating,
            comment: editComment.trim(),
          }),
        }
      );

      const result =
        await response.json();

      if (!response.ok || !result.success) {
        alert(
          result.message ||
            "Failed to update review"
        );

        return;
      }

      // Update review locally
      setReviews((previous) =>
        previous.map((review) =>
          review.id === reviewId
            ? {
                ...review,
                rating:
                  result.data.rating,
                comment:
                  result.data.comment,
              }
            : review
        )
      );

      handleCancelEdit();
    } catch (error) {
      console.error(
        "Update review error:",
        error
      );

      alert(
        "Something went wrong while updating the review."
      );
    } finally {
      setEditLoading(false);
    }
  }

  // -----------------------------------------
  // Delete review
  // -----------------------------------------

  async function handleDeleteReview(
    reviewId: string
  ) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeleteReviewId(reviewId);

      const response = await fetch(
        `/api/reviews/${reviewId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result =
        await response.json();

      if (!response.ok || !result.success) {
        alert(
          result.message ||
            "Failed to delete review"
        );

        return;
      }

      setReviews((previous) =>
        previous.filter(
          (review) =>
            review.id !== reviewId
        )
      );

      if (
        editingReviewId === reviewId
      ) {
        handleCancelEdit();
      }
    } catch (error) {
      console.error(
        "Delete review error:",
        error
      );

      alert(
        "Something went wrong while deleting the review."
      );
    } finally {
      setDeleteReviewId(null);
    }
  }

  // -----------------------------------------
  // Loading
  // -----------------------------------------

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="rounded-2xl bg-white px-10 py-8 text-center shadow-lg">

          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

          <p className="mt-4 font-semibold text-gray-700">
            Loading your dashboard...
          </p>

        </div>
      </main>
    );
  }

  // -----------------------------------------
  // Error
  // -----------------------------------------

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">

        <div className="max-w-md rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

          <div className="text-5xl">
            ⚠️
          </div>

          <h1 className="mt-4 text-2xl font-bold text-red-800">
            Something went wrong
          </h1>

          <p className="mt-2 text-red-600">
            {error}
          </p>

          <button
            onClick={() =>
              window.location.reload()
            }
            className="mt-6 rounded-xl bg-black px-6 py-3 font-bold text-white transition hover:bg-gray-800"
          >
            Try Again
          </button>

        </div>

      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">

      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-6 lg:px-8">

        {/* =====================================
            HERO
        ===================================== */}

        <div className="overflow-hidden rounded-3xl bg-black p-7 text-white shadow-xl sm:p-10">

          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">

            <div>

              <p className="text-sm font-bold uppercase tracking-widest text-gray-300">
                College Discovery
              </p>

              <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                Welcome back, {user?.name}! 👋
              </h1>

              <p className="mt-3 max-w-2xl text-gray-300">
                Manage your saved colleges, reviews and
                college comparisons from one place.
              </p>

              <p className="mt-4 text-sm text-gray-400">
                {user?.email}
              </p>

            </div>

            <div className="flex flex-wrap gap-3">

              <button
                onClick={() =>
                  router.push("/")
                }
                className="rounded-xl bg-white px-5 py-3 font-bold text-black transition hover:bg-gray-200"
              >
                🔍 Explore Colleges
              </button>

              <button
                onClick={handleLogout}
                disabled={logoutLoading}
                className="rounded-xl border border-gray-600 px-5 py-3 font-bold text-white transition hover:bg-gray-800 disabled:opacity-50"
              >
                {logoutLoading
                  ? "Logging out..."
                  : "Logout"}
              </button>

            </div>

          </div>

        </div>

        {/* =====================================
            STATISTICS
        ===================================== */}

        <div className="mt-7 grid gap-5 sm:grid-cols-3">

          {/* Saved Colleges */}

          <div className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-sm font-bold uppercase tracking-wide text-gray-500">
                  Saved Colleges
                </p>

                <p className="mt-2 text-4xl font-extrabold text-gray-950">
                  {savedColleges.length}
                </p>

              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl">
                ❤️
              </div>

            </div>

          </div>

          {/* Reviews */}

          <div className="rounded-2xl border border-yellow-100 bg-white p-6 shadow-sm">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-sm font-bold uppercase tracking-wide text-gray-500">
                  My Reviews
                </p>

                <p className="mt-2 text-4xl font-extrabold text-gray-950">
                  {reviews.length}
                </p>

              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-50 text-2xl">
                ⭐
              </div>

            </div>

          </div>

          {/* Account */}

          <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-sm font-bold uppercase tracking-wide text-gray-500">
                  Account
                </p>

                <p className="mt-2 text-2xl font-extrabold text-green-600">
                  Active
                </p>

              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-2xl">
                ✓
              </div>

            </div>

          </div>

        </div>

        {/* =====================================
            SAVED COLLEGES
        ===================================== */}

        <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm sm:p-8">

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>

              <div className="inline-flex rounded-full bg-red-50 px-4 py-2 text-sm font-bold text-red-600">
                ❤️ Your Collection
              </div>

              <h2 className="mt-3 text-2xl font-extrabold text-gray-950">
                Saved Colleges
              </h2>

              <p className="mt-1 text-gray-500">
                Colleges you've saved for later.
              </p>

            </div>

            {savedColleges.length > 0 && (
              <button
                onClick={() =>
                  router.push(
                    "/saved-colleges"
                  )
                }
                className="rounded-xl border px-5 py-3 font-bold text-gray-800 transition hover:bg-gray-50"
              >
                View All →
              </button>
            )}

          </div>

          {savedColleges.length === 0 ? (

            <div className="mt-7 rounded-2xl border-2 border-dashed border-gray-200 p-10 text-center">

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 text-4xl">
                🎓
              </div>

              <h3 className="mt-5 text-xl font-bold text-gray-900">
                No saved colleges yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-gray-500">
                Explore colleges and save the ones you're
                interested in.
              </p>

              <button
                onClick={() =>
                  router.push("/")
                }
                className="mt-6 rounded-xl bg-black px-6 py-3 font-bold text-white transition hover:bg-gray-800"
              >
                Explore Colleges
              </button>

            </div>

          ) : (

            <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">

              {savedColleges.map(
                (saved) => {

                  const college =
                    saved.college;

                  return (
                    <div
                      key={saved.id}
                      className="group rounded-2xl border border-gray-200 bg-white p-5 transition hover:-translate-y-1 hover:border-gray-300 hover:shadow-xl"
                    >

                      <div className="flex items-start justify-between gap-3">

                        <div>

                          <h3 className="text-lg font-extrabold text-gray-950">
                            {college.name}
                          </h3>

                          <p className="mt-2 text-sm font-medium text-gray-500">
                            📍{" "}
                            {college.location}
                          </p>

                        </div>

                        <span className="rounded-lg bg-yellow-50 px-3 py-2 text-sm font-bold">
                          ⭐{" "}
                          {college.rating}
                        </span>

                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-3">

                        <div className="rounded-xl bg-gray-50 p-3">

                          <p className="text-xs font-bold text-gray-500">
                            FEES
                          </p>

                          <p className="mt-1 font-bold text-gray-900">
                            ₹
                            {college.fees.toLocaleString(
                              "en-IN"
                            )}
                          </p>

                        </div>

                        <div className="rounded-xl bg-gray-50 p-3">

                          <p className="text-xs font-bold text-gray-500">
                            RATING
                          </p>

                          <p className="mt-1 font-bold text-gray-900">
                            ⭐{" "}
                            {college.rating}
                          </p>

                        </div>

                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-3">

                        <button
                          onClick={() =>
                            router.push(
                              `/colleges/${college.id}`
                            )
                          }
                          className="rounded-xl bg-black px-4 py-3 text-sm font-bold text-white transition hover:bg-gray-800"
                        >
                          View Details
                        </button>

                        <button
                          onClick={() =>
                            handleRemove(
                              college.id
                            )
                          }
                          disabled={
                            removingId ===
                            college.id
                          }
                          className="rounded-xl border border-red-200 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {removingId ===
                          college.id
                            ? "Removing..."
                            : "Remove"}
                        </button>

                      </div>

                      <button
                        onClick={() =>
                          handleCompare(
                            college.id
                          )
                        }
                        className="mt-3 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-50"
                      >
                        ⚖️ Compare College
                      </button>

                    </div>
                  );
                }
              )}

            </div>

          )}

        </div>

        {/* =====================================
            MY REVIEWS
        ===================================== */}

        <div className="mt-8 rounded-3xl bg-white p-6 shadow-sm sm:p-8">

          <div>

            <div className="inline-flex rounded-full bg-yellow-50 px-4 py-2 text-sm font-bold text-yellow-700">
              ⭐ Your Activity
            </div>

            <h2 className="mt-3 text-2xl font-extrabold text-gray-950">
              My Reviews
            </h2>

            <p className="mt-1 text-gray-500">
              Reviews you've written.
            </p>

          </div>

          {reviews.length === 0 ? (

            <div className="mt-7 rounded-2xl border-2 border-dashed border-gray-200 p-10 text-center">

              <div className="text-4xl">
                ✍️
              </div>

              <h3 className="mt-4 text-lg font-bold text-gray-900">
                No reviews yet
              </h3>

              <p className="mt-2 text-gray-500">
                Visit a college and share your experience.
              </p>

            </div>

          ) : (

            <div className="mt-7 space-y-4">

              {reviews.map(
                (review) => {

                  const isEditing =
                    editingReviewId ===
                    review.id;

                  return (
                    <div
                      key={review.id}
                      className="rounded-2xl border border-gray-200 p-5 transition hover:shadow-md"
                    >

                      {/* Review Header */}

                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                        <div>

                          <h3 className="font-extrabold text-gray-950">
                            {review.college.name}
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            Your review
                          </p>

                        </div>

                        {!isEditing && (
                          <div className="rounded-lg bg-yellow-50 px-4 py-2 font-bold">
                            ⭐{" "}
                            {review.rating}/5
                          </div>
                        )}

                      </div>

                      {/* =================================
                          EDIT FORM
                      ================================= */}

                      {isEditing ? (

                        <div className="mt-5 rounded-2xl bg-gray-50 p-5">

                          <h4 className="text-lg font-bold text-gray-900">
                            Edit Review
                          </h4>

                          {/* Rating */}

                          <div className="mt-4">

                            <label className="mb-2 block text-sm font-bold text-gray-700">
                              Rating
                            </label>

                            <select
                              value={
                                editRating
                              }
                              onChange={(e) =>
                                setEditRating(
                                  Number(
                                    e.target
                                      .value
                                  )
                                )
                              }
                              className="rounded-xl border bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-black"
                            >

                              <option value={5}>
                                5 ⭐
                              </option>

                              <option value={4}>
                                4 ⭐
                              </option>

                              <option value={3}>
                                3 ⭐
                              </option>

                              <option value={2}>
                                2 ⭐
                              </option>

                              <option value={1}>
                                1 ⭐
                              </option>

                            </select>

                          </div>

                          {/* Comment */}

                          <div className="mt-4">

                            <label className="mb-2 block text-sm font-bold text-gray-700">
                              Comment
                            </label>

                            <textarea
                              value={
                                editComment
                              }
                              onChange={(e) =>
                                setEditComment(
                                  e.target
                                    .value
                                )
                              }
                              rows={5}
                              maxLength={1000}
                              className="w-full rounded-xl border bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-black"
                            />

                            <p className="mt-1 text-right text-xs text-gray-500">
                              {
                                editComment.length
                              }
                              /1000
                            </p>

                          </div>

                          {/* Edit Buttons */}

                          <div className="mt-4 flex flex-wrap gap-3">

                            <button
                              onClick={() =>
                                handleUpdateReview(
                                  review.id
                                )
                              }
                              disabled={
                                editLoading
                              }
                              className="rounded-xl bg-black px-5 py-3 text-sm font-bold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {editLoading
                                ? "Saving..."
                                : "Save Changes"}
                            </button>

                            <button
                              onClick={
                                handleCancelEdit
                              }
                              disabled={
                                editLoading
                              }
                              className="rounded-xl border px-5 py-3 text-sm font-bold text-gray-700 transition hover:bg-white disabled:opacity-50"
                            >
                              Cancel
                            </button>

                          </div>

                        </div>

                      ) : (

                        /* =================================
                           NORMAL REVIEW
                        ================================= */

                        <>

                          <p className="mt-4 leading-7 text-gray-600">
                            "{review.comment}"
                          </p>

                          {/* Actions */}

                          <div className="mt-5 flex flex-wrap gap-3">

                            <button
                              onClick={() =>
                                handleEditReview(
                                  review
                                )
                              }
                              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-bold text-gray-700 transition hover:bg-gray-50"
                            >
                              ✏️ Edit
                            </button>

                            <button
                              onClick={() =>
                                handleDeleteReview(
                                  review.id
                                )
                              }
                              disabled={
                                deleteReviewId ===
                                review.id
                              }
                              className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {deleteReviewId ===
                              review.id
                                ? "Deleting..."
                                : "🗑️ Delete"}
                            </button>

                            <button
                              onClick={() =>
                                router.push(
                                  `/colleges/${review.college.id}`
                                )
                              }
                              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-bold text-black transition hover:bg-gray-50"
                            >
                              View College →
                            </button>

                          </div>

                        </>

                      )}

                    </div>
                  );
                }
              )}

            </div>

          )}

        </div>

      </section>

    </main>
  );
}