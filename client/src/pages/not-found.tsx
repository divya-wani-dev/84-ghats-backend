import { useEffect } from "react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, navigate] = useLocation();

  useEffect(() => {
    // Redirect to home page if accessing a non-existent page
    navigate("/");
  }, [navigate]);

  return null; // No need to render anything since we're redirecting
}
