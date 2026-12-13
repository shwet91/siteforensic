import { Suspense } from "react";
import { ContactClient } from "@/components/contact-client";

export default function ContactPage(){return <Suspense fallback={<main className="standard-main section-wrap"/>}><ContactClient/></Suspense>}
