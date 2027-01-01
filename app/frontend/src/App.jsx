import { useEffect, useState } from "react";

const FIELD_GROUPS = [
  {
    title: "Location",
    fields: [
      ["longitude", "Longitude", "degrees", "West-to-east position of the district.", -124.35, -114.31],
      ["latitude", "Latitude", "degrees", "South-to-north position of the district.", 32.54, 41.95],
    ],
  },
  {
    title: "District",
    fields: [
      ["housing_median_age", "Median house age", "years", "The district's median housing age.", 1, 52],
      ["total_rooms", "Total rooms", "rooms", "Rooms across the district.", 2, 39320],
      ["total_bedrooms", "Total bedrooms", "bedrooms", "Bedrooms across the district.", 1, 6445],
      ["population", "Population", "people", "People living in the district.", 3, 35682],
      ["households", "Households", "households", "Households in the district.", 1, 6082],
    ],
  },
  {
    title: "Income",
    fields: [
      ["median_income", "Median income", "$10,000s", "For example, 2.5 means about $25,000.", 0.4999, 15.0001],
    ],
  },
];

const EXAMPLE = {
  longitude: "-119.01",
  latitude: "36.06",
  housing_median_age: "25",
  total_rooms: "1505",
  total_bedrooms: "437",
  population: "1392",
  households: "359",
  median_income: "1.6812",
  ocean_proximity: "INLAND",
};
const DATASET_MEDIAN = 179700;
const money = (value) => "$" + Math.round(value).toLocaleString();

function validate(form) {
  const errors = {};
  for (const group of FIELD_GROUPS) {
    for (const [name, label, , , min, max] of group.fields) {
      const value = form[name];
      if (value === undefined || value === null || value === "") {
        errors[name] = `${label} is required.`;
      } else if (!Number.isFinite(Number(value))) {
        errors[name] = `Enter a valid number for ${label.toLowerCase()}.`;
      } else if (Number(value) < min || Number(value) > max) {
        errors[name] = `Enter a value from ${min} to ${max}.`;
      }
    }
  }

  if (!form.ocean_proximity) errors.ocean_proximity = "Choose an ocean proximity.";
  if (
    !errors.total_bedrooms &&
    !errors.total_rooms &&
    Number(form.total_bedrooms) > Number(form.total_rooms)
  ) {
    errors.total_bedrooms = "Bedrooms cannot be greater than total rooms.";
  }
  return errors;
}

function ComparisonBar({ label, value, max, className = "" }) {
  return (
    <div className="comparison-row">
      <div className="comparison-label">
        <span>{label}</span>
        <strong>{money(value)}</strong>
      </div>
      <div
        className="bar-track"
        role="img"
        aria-label={`${label}: ${money(value)}`}
      >
        <div
          className={`bar-fill ${className}`}
          style={{ width: `${Math.max(2, (value / max) * 100)}%` }}
        />
      </div>
    </div>
  );
}

export default function App() {
  const [info, setInfo] = useState(null);
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/info")
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load model information.");
        return response.json();
      })
      .then(setInfo)
      .catch(() => setError("Cannot reach the backend. Is Flask running?"));
  }, []);

  const update = (event) => {
    const next = { ...form, [event.target.name]: event.target.value };
    setForm(next);
    setResult(null);
    setError("");
    if (submitted) setErrors(validate(next));
  };

  const fillExample = () => {
    setForm(EXAMPLE);
    setErrors({});
    setSubmitted(false);
    setResult(null);
    setError("");
  };

  const reset = () => {
    setForm({});
    setErrors({});
    setSubmitted(false);
    setResult(null);
    setError("");
  };

  async function predict(event) {
    event.preventDefault();
    const validationErrors = validate(form);
    setErrors(validationErrors);
    setSubmitted(true);
    setError("");
    setResult(null);
    if (Object.keys(validationErrors).length) return;

    setLoading(true);
    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (response.ok) setResult(data);
      else setError(data.error || "Unable to predict a price.");
    } catch {
      setError("Cannot reach the backend. Is Flask running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">Real Estate Price Estimator · California Housing</p>
        <h1>Estimate a California housing district’s value</h1>
        <p className="intro">
          Enter district details to get a live estimate from the selected trained model.
          Estimates describe district-level median values, not individual homes.
        </p>
        {info && (
          <div className="project-facts" aria-label="Project and model information">
            <span>Dataset: California Housing</span>
            <span>Selected trained model: <strong>{info.model_name}</strong></span>
          </div>
        )}
      </header>

      <form className="estimator-form" onSubmit={predict} noValidate>
        {FIELD_GROUPS.map((group) => (
          <fieldset className="input-group" key={group.title}>
            <legend>{group.title}</legend>
            <div className="field-grid">
              {group.fields.map(([name, label, unit, help, min, max]) => (
                <div className="field" key={name}>
                  <label htmlFor={name}>
                    {label} <span className="unit">({unit})</span>
                  </label>
                  <input
                    id={name}
                    name={name}
                    type="number"
                    step="any"
                    min={min}
                    max={max}
                    value={form[name] ?? ""}
                    onChange={update}
                    aria-invalid={Boolean(errors[name])}
                    aria-describedby={`${name}-help${errors[name] ? ` ${name}-error` : ""}`}
                  />
                  <p className="field-help" id={`${name}-help`}>{help}</p>
                  {errors[name] && (
                    <p className="field-error" id={`${name}-error`} role="alert">
                      {errors[name]}
                    </p>
                  )}
                </div>
              ))}
              {group.title === "District" && (
                <div className="field">
                  <label htmlFor="ocean_proximity">Ocean proximity</label>
                  <select
                    id="ocean_proximity"
                    name="ocean_proximity"
                    value={form.ocean_proximity ?? ""}
                    onChange={update}
                    aria-invalid={Boolean(errors.ocean_proximity)}
                    aria-describedby={`ocean-help${errors.ocean_proximity ? " ocean-error" : ""}`}
                  >
                    <option value="" disabled>Select a category</option>
                    {info?.places.map((place) => <option key={place}>{place}</option>)}
                  </select>
                  <p className="field-help" id="ocean-help">The district's distance from the coast.</p>
                  {errors.ocean_proximity && (
                    <p className="field-error" id="ocean-error" role="alert">
                      {errors.ocean_proximity}
                    </p>
                  )}
                </div>
              )}
            </div>
          </fieldset>
        ))}

        <div className="form-actions">
          <button className="button button-primary" type="submit" disabled={loading}>
            {loading ? "Predicting..." : "Predict price"}
          </button>
          <button className="button button-secondary" type="button" onClick={fillExample}>
            Try an example
          </button>
          <button className="button button-quiet" type="button" onClick={reset}>
            Reset
          </button>
        </div>
      </form>

      {error && <p className="message-error" role="alert">{error}</p>}

      {result && (
        <section className="result-card" aria-live="polite" aria-labelledby="result-heading">
          <p className="eyebrow">Estimated median house value</p>
          <h2 id="result-heading">{money(result.price)}</h2>
          <p className="result-range">
            Estimated range (±RMSE of {money(result.rmse)}):{" "}
            {money(Math.max(0, result.price - result.rmse))}–{money(result.price + result.rmse)}
          </p>
          <div className="comparison-chart" aria-label="Estimate compared with dataset median">
            <ComparisonBar
              label="Your estimate"
              value={result.price}
              max={Math.max(result.price, DATASET_MEDIAN)}
              className="bar-estimate"
            />
            <ComparisonBar
              label="Dataset median"
              value={DATASET_MEDIAN}
              max={Math.max(result.price, DATASET_MEDIAN)}
              className="bar-median"
            />
          </div>
        </section>
      )}

      {info && (
        <section className="model-section" aria-labelledby="models-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Experiment results</p>
              <h2 id="models-heading">Compare model performance</h2>
            </div>
            <p>Models evaluated on the same test split. Lower MAE and RMSE are better; higher R² is better.</p>
          </div>
          <div className="table-scroll">
            <table>
              <caption className="visually-hidden">Performance metrics for each price estimation model</caption>
              <thead>
                <tr><th scope="col">Model</th><th scope="col">MAE</th><th scope="col">RMSE</th><th scope="col">R²</th></tr>
              </thead>
              <tbody>
                {info.results.map((model) => (
                  <tr
                    key={model.Model}
                    className={model.Model === info.model_name ? "selected-model" : ""}
                  >
                    <th scope="row">
                      {model.Model}
                      {model.Model === info.model_name && <span className="selected-badge">In use</span>}
                    </th>
                    <td>{money(model.MAE)}</td>
                    <td>{money(model.RMSE)}</td>
                    <td>{model.R2.toFixed(3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <footer className="data-note">
        <strong>Dataset and limitations</strong>
        <p>
          Based on the 1990 U.S. Census California Housing data from{" "}
          <a
            href="https://www.kaggle.com/datasets/camnugent/california-housing-prices"
            target="_blank"
            rel="noreferrer"
          >
            Kaggle’s California Housing Prices dataset
          </a>
          . Results describe district-level median values, not individual homes, and are estimates rather than financial advice.
        </p>
      </footer>
    </main>
  );
}
