import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { problemsAPI } from "../services/api";
import RouteLoader from "../components/RouteLoader";

/**
 * POTDRedirect — Fetches today's Problem of the Day and
 * immediately redirects to its detail page.
 */
function POTDRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    const redirect = async () => {
      try {
        const res = await problemsAPI.getPOTD();
        navigate(`/problems/${res.data._id}`, { replace: true });
      } catch {
        navigate("/problems", { replace: true });
      }
    };
    redirect();
  }, [navigate]);

  return <RouteLoader />;
}

export default POTDRedirect;
