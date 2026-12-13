import { NextResponse } from "next/server";
export function GET(){return NextResponse.json({name:"SiteForensic Clone",version:"2",network:"eip155:8453",description:"Visual reproduction of the public SiteForensic interface. No payment endpoint is configured."})}
