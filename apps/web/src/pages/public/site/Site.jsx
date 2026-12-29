import { useResource } from "../../../shared/api/resource";
import { useLocation, useNavigate } from "react-router-dom";
import PublicSite from "./PublicSite";

export default function Site() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const page = pathname.slice(1) || "inicio";
  const platform = useResource("/public/platform");
  return (
    <PublicSite
      platform={platform.data}
      key={page}
      page={page}
      navigate={navigate}
      reduceMotion={matchMedia("(prefers-reduced-motion: reduce)").matches}
    />
  );
}
