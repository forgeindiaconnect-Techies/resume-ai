import React from "react";
import { Navigate, Outlet, useParams } from "react-router-dom";

const SessionProtectedRoute = () => {
  const { sessionId, resumeId } = useParams();
  const id = sessionId || resumeId;

  if (!id) {
    return <Navigate to="/" replace />;
  }

  const activeSessionId = localStorage.getItem("activeResumeSessionId");
  const hasDraft = !!localStorage.getItem(`resume_draft_${id}`);
  const hasToken = !!localStorage.getItem("token");

  if (id === activeSessionId || hasDraft || hasToken) {
    return <Outlet />;
  }

  return <Navigate to="/" replace />;
};

export default SessionProtectedRoute;
