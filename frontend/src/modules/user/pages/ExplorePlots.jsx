
import usePlots from '../hooks/usePlots';
import '../styles/explore-plots.css';

export default function ExplorePlots() {
  const { plots, loading, error } = usePlots();

  if (loading) {
    return (
      <div className="explore-plots-page">
        <h2>Explore Plots</h2>
        <p>Loading plots...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="explore-plots-page">
        <h2>Explore Plots</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="explore-plots-page">
      <div className="explore-plots-header">
        <div>
          <h1>Explore Plots</h1>
          <p>Explore available plots in our housing scheme.</p>
        </div>

        <div className="plots-total">
          <strong>{plots.length}</strong>
          <span>Total Plots</span>
        </div>
      </div>

      {plots.length === 0 ? (
        <p>No plots are currently available.</p>
      ) : (
        <div className="plots-grid">
          {plots.map((plot) => (
            <div className="plot-card" key={plot.id}>
              <div className="plot-card-top">
                <h3>Plot {plot.plot_number}</h3>
                <span className={`plot-status ${plot.status}`}>
                  {plot.status}
                </span>
              </div>

              <p>Block: {plot.block}</p>
              <p>Size: {plot.size} {plot.size_unit}</p>
              <p>
                Price: {Number(plot.price).toLocaleString()}
              </p>

              {plot.description && (
                <p>{plot.description}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
