export default function Loading({ text = "Loading..." }) {
  return (
    <div className="d-flex align-items-center justify-content-center py-4">
      <div className="spinner-border text-danger me-2" role="status" aria-label="Loading" />
      <span>{text}</span>
    </div>
  );
}

