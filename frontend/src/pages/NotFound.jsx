import { Link } from "react-router-dom";

function NotFound() {
  return (
    <main className="store-page narrow">
      <div className="card center not-found">
        <h1>404</h1>
        <p>The page you are looking for does not exist.</p>
        <Link className="btn btn-primary" to="/">Back to Home</Link>
      </div>
    </main>
  );
}

export default NotFound;
