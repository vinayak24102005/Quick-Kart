import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Star } from "lucide-react";
import { createProductReview, getProductById, getProductReviews } from "../api/productsApi";
import { getErrorMessage } from "../api/apiClient";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Spinner from "../components/Spinner";
import { formatDate, formatPrice } from "../utils/format";

function Stars({ value = 0 }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={16} className={star <= value ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
      ))}
    </span>
  );
}

function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { isLoggedin } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let ignore = false;
    setProduct(null);
    setReviews(null);
    setError("");
    setReviewError("");
    setQty(1);
    getProductById(id)
      .then((p) => !ignore && setProduct(p))
      .catch((err) => !ignore && setError(getErrorMessage(err, "Could not load product")));
    getProductReviews(id)
      .then((data) => !ignore && setReviews(data))
      .catch((err) => !ignore && setReviewError(getErrorMessage(err, "Could not load reviews")));
    return () => { ignore = true; };
  }, [id]);

  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;
  if (!product) return <Spinner />;

  const outOfStock = product.stock <= 0;
  const handleAddToCart = () => {
    if (!isLoggedin) {
      navigate("/login-required", {
        state: { from: { pathname: location.pathname, search: location.search, hash: location.hash } },
      });
      return;
    }

    addToCart(product._id, qty);
  };

  const submitReview = async (event) => {
    event.preventDefault();
    setSubmittingReview(true);
    try {
      await createProductReview(id, { rating, comment });
      setComment("");
      setRating(5);
      toast("Review submitted and awaiting approval");
    } catch (err) {
      toast(getErrorMessage(err), "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-5xl">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-sky-600 hover:underline">
        <ArrowLeft size={16} /> Back to shop
      </Link>

      <div className="mt-5 grid md:grid-cols-2 gap-8 bg-white rounded-2xl border border-slate-200 p-5 md:p-8">
        <img src={product.image} alt={product.name} className="w-full h-72 md:h-96 object-cover rounded-xl bg-slate-100" />

        <div className="flex flex-col">
          {product.category && <span className="text-xs font-semibold text-sky-600 uppercase tracking-wide">{product.category}</span>}
          <h1 className="text-2xl font-bold text-slate-800 mt-1">{product.name}</h1>
          <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <Stars value={Math.round(product.averageRating || 0)} />
            <span>{product.averageRating || 0} ({product.reviewCount || 0} reviews)</span>
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-3">{formatPrice(product.price)}</p>
          <p className="text-slate-600 mt-4 leading-relaxed">{product.description}</p>

          <p className={`mt-4 text-sm font-medium ${outOfStock ? "text-red-500" : product.stock <= 5 ? "text-amber-600" : "text-emerald-600"}`}>
            {outOfStock ? "Out of stock" : product.stock <= 5 ? `Only ${product.stock} left` : "In stock"}
          </p>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center border border-gray-300 rounded-lg">
              <button className="px-3 py-2 disabled:opacity-40" disabled={qty <= 1} onClick={() => setQty(qty - 1)} aria-label="Decrease quantity">−</button>
              <span className="w-10 text-center text-sm">{qty}</span>
              <button className="px-3 py-2 disabled:opacity-40" disabled={qty >= product.stock} onClick={() => setQty(qty + 1)} aria-label="Increase quantity">+</button>
            </div>
            <button
              disabled={outOfStock}
              onClick={handleAddToCart}
              className="flex-1 bg-sky-500 hover:bg-sky-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg transition shadow-md shadow-sky-100"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="text-xl font-bold text-slate-800">Customer reviews</h2>
        {reviewError && <p className="mt-3 text-sm text-red-500">{reviewError}</p>}

        {isLoggedin ? (
          <form onSubmit={submitReview} className="mt-4 bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="font-semibold text-slate-800">Write a review</h3>
            <p className="mt-1 text-sm text-slate-500">You can review this product after one of your orders is delivered.</p>
            <div className="mt-4">
              <span className="block text-sm font-medium text-slate-700 mb-2">Rating</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`${star} star${star === 1 ? "" : "s"}`}
                    className="p-1"
                  >
                    <Star size={20} className={star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
                  </button>
                ))}
              </div>
            </div>
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              required
              maxLength={2000}
              rows={4}
              placeholder="Share your experience"
              className="mt-4 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
            />
            <button
              disabled={submittingReview}
              className="mt-3 bg-sky-500 hover:bg-sky-600 disabled:opacity-60 text-white text-sm font-medium px-5 py-2 rounded-lg"
            >
              {submittingReview ? "Submitting..." : "Submit review"}
            </button>
          </form>
        ) : (
          <p className="mt-4 text-sm text-slate-500">
            <Link
              to="/login-required"
              state={{ from: { pathname: location.pathname, search: location.search, hash: location.hash } }}
              className="text-sky-600 hover:underline"
            >
              Log in
            </Link> to write a review.
          </p>
        )}

        <div className="mt-5 space-y-3">
          {reviewError ? null : !reviews ? (
            <Spinner label="Loading reviews..." />
          ) : reviews.reviews.length === 0 ? (
            <p className="text-sm text-slate-500">No approved reviews yet.</p>
          ) : (
            reviews.reviews.map((review) => (
              <article key={review._id} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-800">{review.user?.name || "Customer"}</span>
                    <Stars value={review.rating} />
                  </div>
                  <time className="text-xs text-slate-500">{formatDate(review.createdAt)}</time>
                </div>
                <p className="mt-2 text-sm text-slate-600 whitespace-pre-wrap">{review.comment}</p>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default ProductDetail;
