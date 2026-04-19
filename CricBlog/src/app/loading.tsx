export default function Loading() {
  return (
    <div className="loading-state">
      <div style={{ display: 'inline-block', border: '3px solid rgba(255, 255, 255, 0.1)', borderTopColor: 'var(--accent)', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite' }}></div>
      <p style={{ marginTop: '1rem' }}>Padding Up...</p>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
