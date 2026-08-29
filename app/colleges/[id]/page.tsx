"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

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

type Review = {
  id: string;
  rating: number;
  comment: string;
  user: {
    id: string;
    name: string;
  };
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
  reviews: Review[];
};

type User = {
  id: string;
  name: string;
  email: string;
};

export default function CollegeDetailPage() {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const [college, setCollege] = useState<College | null>(null);
  const [user, setUser] = useState<User | null>(null);

  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);

  const [error, setError] = useState("");

  // -----------------------------------------
  // Add Review State
  // -----------------------------------------

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  // -----------------------------------------
  // Edit Review State
  // -----------------------------------------

  const [editingReviewId, setEditingReviewId] = useState<string | null>(
    null
  );

  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");

  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");

  // -----------------------------------------
  // Delete Review State
  // -----------------------------------------

  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(
    null
  );

  // -----------------------------------------
  // Fetch logged-in user
  // -----------------------------------------

  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store",
        });

        const result = await response.json();

        if (response.ok && result.success) {
          setUser(result.data);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Auth check error:", error);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    }

    fetchUser();
  }, []);

  // -----------------------------------------
  // Fetch college
  // -----------------------------------------

  useEffect(() => {
    async function fetchCollege() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`/api/colleges/${id}`, {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "College not found");
        }

        setCollege(result.data);
      } catch (error) {
        console.error("College fetch error:", error);
        setError("Unable to load college details");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchCollege();
    }
  }, [id]);

  // -----------------------------------------
  // Submit Review
  // -----------------------------------------

  async function handleReviewSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!user) {
      setReviewError("Please login to write a review.");
      return;
    }

    if (!reviewComment.trim()) {
      setReviewError("Please write a comment.");
      return;
    }

    if (reviewComment.trim().length > 1000) {
      setReviewError(
        "Comment cannot exceed 1000 characters."
      );
      return;
    }

    try {
      setReviewLoading(true);
      setReviewMessage("");
      setReviewError("");

      const response = await fetch(
        `/api/colleges/${id}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            rating: reviewRating,
            comment: reviewComment.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        setReviewError(
          result.message || "Failed to add review"
        );
        return;
      }

      setReviewMessage(
        "Review added successfully! ✅"
      );

      setReviewComment("");
      setReviewRating(5);

      setCollege((previous) => {
        if (!previous) return previous;

        return {
          ...previous,
          reviews: [
            result.data,
            ...previous.reviews,
          ],
        };
      });
    } catch (error) {
      console.error("Review submit error:", error);

      setReviewError(
        "Something went wrong. Please try again."
      );
    } finally {
      setReviewLoading(false);
    }
  }

  // -----------------------------------------
  // Start Editing Review
  // -----------------------------------------

  function handleStartEdit(review: Review) {
    setEditingReviewId(review.id);
    setEditRating(review.rating);
    setEditComment(review.comment);
    setEditError("");
  }

  // -----------------------------------------
  // Cancel Editing
  // -----------------------------------------

  function handleCancelEdit() {
    setEditingReviewId(null);
    setEditRating(5);
    setEditComment("");
    setEditError("");
  }

  // -----------------------------------------
  // Update Review
  // -----------------------------------------

  async function handleUpdateReview(
    reviewId: string
  ) {
    if (!user) {
      setEditError("Please login first.");
      return;
    }

    if (!editComment.trim()) {
      setEditError("Please write a comment.");
      return;
    }

    if (editComment.trim().length > 1000) {
      setEditError(
        "Comment cannot exceed 1000 characters."
      );
      return;
    }

    try {
      setEditLoading(true);
      setEditError("");

      const response = await fetch(
        `/api/reviews/${reviewId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            rating: editRating,
            comment: editComment.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        setEditError(
          result.message || "Failed to update review"
        );
        return;
      }

      // Update review inside college state
      setCollege((previous) => {
        if (!previous) return previous;

        return {
          ...previous,
          reviews: previous.reviews.map(
            (review) =>
              review.id === reviewId
                ? result.data
                : review
          ),
        };
      });

      setEditingReviewId(null);
      setEditRating(5);
      setEditComment("");
      setEditError("");
    } catch (error) {
      console.error("Update review error:", error);

      setEditError(
        "Something went wrong. Please try again."
      );
    } finally {
      setEditLoading(false);
    }
  }

  // -----------------------------------------
  // Delete Review
  // -----------------------------------------

  async function handleDeleteReview(
    reviewId: string
  ) {
    if (!user) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingReviewId(reviewId);

      const response = await fetch(
        `/api/reviews/${reviewId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        alert(
          result.message || "Failed to delete review"
        );
        return;
      }

      // Remove review from UI
      setCollege((previous) => {
        if (!previous) return previous;

        return {
          ...previous,
          reviews: previous.reviews.filter(
            (review) => review.id !== reviewId
          ),
        };
      });

      // If deleted review was being edited
      if (editingReviewId === reviewId) {
        handleCancelEdit();
      }
    } catch (error) {
      console.error("Delete review error:", error);

      alert(
        "Something went wrong while deleting the review."
      );
    } finally {
      setDeletingReviewId(null);
    }
  }

  // -----------------------------------------
  // Loading
  // -----------------------------------------

  if (loading || authLoading) {
    return (
      <main className="min-h-screen bg-gray-50 p-10 text-center">
        <p className="text-gray-600">
          Loading college details...
        </p>
      </main>
    );
  }

  // -----------------------------------------
  // Error
  // -----------------------------------------

  if (error || !college) {
    return (
      <main className="min-h-screen bg-gray-50 p-10 text-center">
        <p className="text-red-600">
          {error || "College not found"}
        </p>

        <button
          onClick={() => router.push("/")}
          className="mt-5 rounded-lg bg-black px-5 py-2.5 text-white"
        >
          ← Back to Colleges
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <section className="mx-auto max-w-5xl px-6 py-12">

        {/* ===================================== */}
        {/* Header */}
        {/* ===================================== */}

        <div className="rounded-xl bg-white p-8 shadow-sm">

          <button
            onClick={() => router.back()}
            className="mb-5 text-sm text-gray-600 hover:text-black"
          >
            ← Back
          </button>

          <h1 className="text-4xl font-bold text-gray-900">
            {college.name}
          </h1>

          <p className="mt-2 text-gray-600">
            📍 {college.location}
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">

            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-sm text-gray-500">
                Fees
              </p>

              <p className="text-xl font-semibold">
                ₹{college.fees.toLocaleString("en-IN")}
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-sm text-gray-500">
                Rating
              </p>

              <p className="text-xl font-semibold">
                ⭐ {college.rating}
              </p>
            </div>

          </div>
        </div>

        {/* ===================================== */}
        {/* Overview */}
        {/* ===================================== */}

        <div className="mt-6 rounded-xl bg-white p-8 shadow-sm">

          <h2 className="text-2xl font-bold">
            Overview
          </h2>

          <p className="mt-3 leading-7 text-gray-600">
            {college.overview}
          </p>

        </div>

        {/* ===================================== */}
        {/* Courses */}
        {/* ===================================== */}

        <div className="mt-6 rounded-xl bg-white p-8 shadow-sm">

          <h2 className="text-2xl font-bold">
            Courses
          </h2>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">

            {college.courses.map((course) => (
              <div
                key={course.id}
                className="rounded-lg border p-4"
              >
                {course.name}
              </div>
            ))}

          </div>

        </div>

        {/* ===================================== */}
        {/* Placements */}
        {/* ===================================== */}

        <div className="mt-6 rounded-xl bg-white p-8 shadow-sm">

          <h2 className="text-2xl font-bold">
            Placements
          </h2>

          <div className="mt-4 space-y-3">

            {college.placements.map(
              (placement) => (
                <div
                  key={placement.id}
                  className="grid gap-3 rounded-lg border p-4 sm:grid-cols-3"
                >

                  <div>
                    <p className="text-sm text-gray-500">
                      Year
                    </p>

                    <p className="font-semibold">
                      {placement.year}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Average Package
                    </p>

                    <p className="font-semibold">
                      ₹
                      {placement.averagePackage.toLocaleString(
                        "en-IN"
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Highest Package
                    </p>

                    <p className="font-semibold">
                      ₹
                      {placement.highestPackage.toLocaleString(
                        "en-IN"
                      )}
                    </p>
                  </div>

                </div>
              )
            )}

          </div>

        </div>

        {/* ===================================== */}
        {/* Reviews */}
        {/* ===================================== */}

        <div className="mt-6 rounded-xl bg-white p-8 shadow-sm">

          <h2 className="text-2xl font-bold">
            Reviews
          </h2>

          {/* ================================= */}
          {/* Review Form */}
          {/* ================================= */}

          {user ? (
            <form
              onSubmit={handleReviewSubmit}
              className="mt-6 rounded-lg border bg-gray-50 p-5"
            >

              <h3 className="text-lg font-semibold">
                Write a Review
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Logged in as {user.name}
              </p>

              {/* Rating */}

              <div className="mt-4">

                <label className="mb-2 block text-sm font-medium">
                  Rating
                </label>

                <select
                  value={reviewRating}
                  onChange={(e) =>
                    setReviewRating(
                      Number(e.target.value)
                    )
                  }
                  className="rounded-lg border bg-white px-4 py-2"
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

                <label className="mb-2 block text-sm font-medium">
                  Comment
                </label>

                <textarea
                  value={reviewComment}
                  onChange={(e) =>
                    setReviewComment(e.target.value)
                  }
                  placeholder="Write your experience..."
                  rows={4}
                  maxLength={1000}
                  className="w-full rounded-lg border bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-black"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {reviewComment.length}/1000
                </p>

              </div>

              {/* Submit */}

              <button
                type="submit"
                disabled={reviewLoading}
                className="mt-4 rounded-lg bg-black px-5 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {reviewLoading
                  ? "Submitting..."
                  : "Submit Review"}
              </button>

              {reviewMessage && (
                <p className="mt-3 text-sm text-green-600">
                  {reviewMessage}
                </p>
              )}

              {reviewError && (
                <p className="mt-3 text-sm text-red-600">
                  {reviewError}
                </p>
              )}

            </form>
          ) : (
            <div className="mt-6 rounded-lg border bg-gray-50 p-5">

              <p className="text-gray-600">
                Please login to write a review.
              </p>

              <button
                onClick={() =>
                  router.push("/login")
                }
                className="mt-3 rounded-lg bg-black px-5 py-2 text-white"
              >
                Login
              </button>

            </div>
          )}

          {/* ================================= */}
          {/* Existing Reviews */}
          {/* ================================= */}

          {college.reviews.length === 0 ? (
            <p className="mt-6 text-gray-500">
              No reviews yet.
            </p>
          ) : (
            <div className="mt-6 space-y-4">

              {college.reviews.map((review) => {

                const isMyReview =
                  user?.id === review.user.id;

                const isEditing =
                  editingReviewId === review.id;

                const isDeleting =
                  deletingReviewId === review.id;

                return (
                  <div
                    key={review.id}
                    className="rounded-lg border p-5"
                  >

                    {/* Review Header */}

                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                      <div>
                        <p className="font-semibold text-gray-900">
                          {review.user.name}
                        </p>

                        {isMyReview && (
                          <span className="mt-1 inline-block rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-600">
                            Your Review
                          </span>
                        )}
                      </div>

                      {!isEditing && (
                        <p className="font-semibold">
                          ⭐ {review.rating}
                        </p>
                      )}

                    </div>

                    {/* ================================= */}
                    {/* Edit Form */}
                    {/* ================================= */}

                    {isEditing ? (
                      <div className="mt-4 rounded-lg bg-gray-50 p-4">

                        <h3 className="font-semibold text-gray-900">
                          Edit Your Review
                        </h3>

                        {/* Edit Rating */}

                        <div className="mt-4">

                          <label className="mb-2 block text-sm font-medium">
                            Rating
                          </label>

                          <select
                            value={editRating}
                            onChange={(e) =>
                              setEditRating(
                                Number(e.target.value)
                              )
                            }
                            className="rounded-lg border bg-white px-4 py-2"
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

                        {/* Edit Comment */}

                        <div className="mt-4">

                          <label className="mb-2 block text-sm font-medium">
                            Comment
                          </label>

                          <textarea
                            value={editComment}
                            onChange={(e) =>
                              setEditComment(
                                e.target.value
                              )
                            }
                            rows={4}
                            maxLength={1000}
                            className="w-full rounded-lg border bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-black"
                          />

                          <p className="mt-1 text-right text-xs text-gray-400">
                            {editComment.length}/1000
                          </p>

                        </div>

                        {editError && (
                          <p className="mt-3 text-sm text-red-600">
                            {editError}
                          </p>
                        )}

                        {/* Edit Actions */}

                        <div className="mt-4 flex flex-wrap gap-3">

                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateReview(
                                review.id
                              )
                            }
                            disabled={editLoading}
                            className="rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {editLoading
                              ? "Updating..."
                              : "Save Changes"}
                          </button>

                          <button
                            type="button"
                            onClick={handleCancelEdit}
                            disabled={editLoading}
                            className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                          >
                            Cancel
                          </button>

                        </div>

                      </div>
                    ) : (
                      <>
                        {/* Review Comment */}

                        <p className="mt-3 leading-7 text-gray-600">
                          {review.comment}
                        </p>

                        {/* Edit / Delete */}

                        {isMyReview && (
                          <div className="mt-4 flex flex-wrap gap-3">

                            <button
                              type="button"
                              onClick={() =>
                                handleStartEdit(
                                  review
                                )
                              }
                              disabled={
                                isDeleting
                              }
                              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              ✏️ Edit
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteReview(
                                  review.id
                                )
                              }
                              disabled={isDeleting}
                              className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isDeleting
                                ? "Deleting..."
                                : "🗑️ Delete"}
                            </button>

                          </div>
                        )}

                      </>
                    )}

                  </div>
                );
              })}

            </div>
          )}

        </div>

      </section>
    </main>
  );
}