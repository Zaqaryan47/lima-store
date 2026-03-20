export default function LoadingOverlay({ text }) {
  return (
    <div className="admin-overlay">
      <div className="loader-box">
        <div className="loader-orbit" />
        <p>{text}</p>
      </div>
    </div>
  );
}
