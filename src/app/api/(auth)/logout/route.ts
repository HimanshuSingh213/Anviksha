import axios from "axios";
import { NextRequest, NextResponse } from "next/server";
import { BASE_URL } from "../captcha/route";
import { ApiSuccessResponse } from "@/types/ApiResponse";

export const POST = async (req: NextRequest) => {
  // Anti-abuse: block direct browser navigation and cross-origin requests
  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite === "none" || fetchSite === "cross-site") {
    return NextResponse.json({ error: "Direct API access forbidden" }, { status: 403 });
  }

  try {
    const sessionId = req.cookies.get("JSESSIONID")?.value;

    if (sessionId) {
      await axios.get(`${BASE_URL}/web/logout`, {
        headers: {
          Cookie: `JSESSIONID=${sessionId}`,
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          Referer: `${BASE_URL}/web/student/studenthome`,
          "Sec-Fetch-Site": "same-origin",
          "Sec-Fetch-Mode": "navigate",
          "Sec-Fetch-Dest": "document",
        },
        validateStatus: () => true,
      });
    }

    const payload: ApiSuccessResponse<{ message: string }> = {
      success: true,
      data: { message: "Logged out successfully" },
    };

    const response = NextResponse.json(payload);
    response.cookies.set("JSESSIONID", "", { maxAge: 0, path: "/api" });
    response.cookies.set("auth_session", "", { maxAge: 0, path: "/" });

    return response;
  } catch (err) {
    console.error("Logout route error:", err);

    const payload: ApiSuccessResponse<{ message: string }> = {
      success: true,
      data: { message: "Session cleared locally" },
    };

    const response = NextResponse.json(payload, { status: 200 });
    response.cookies.set("JSESSIONID", "", { maxAge: 0, path: "/api" });
    response.cookies.set("auth_session", "", { maxAge: 0, path: "/" });
    return response;
  }
};