import { Suspense } from "react";
import { HomeClient } from "@/components/home-client";

export default function HomePage() {
  return <Suspense fallback={<main className="home-main" />}><HomeClient /></Suspense>;
}
