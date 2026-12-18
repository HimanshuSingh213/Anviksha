import { ApiErrorResponse, ApiSuccessResponse } from "@/types/ApiResponse";
import axios, { AxiosError } from "axios";
import { NextRequest, NextResponse } from "next/server";
import { BASE_URL } from "../../(auth)/captcha/route";
import { StdIM } from "@/types/internalMarks";

const REQUEST_TIMEOUT = 10000;

const NO_RECORD_PATTERN = /no record found|result not found|record not found|no data/i;
const isNoRecordMessage = (message: unknown) => NO_RECORD_PATTERN.test(String(message ?? ""));

export const GET = async (req: NextRequest) => {
  // Anti-abuse: block direct browser navigation and cross-origin requests
  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite === "none" || fetchSite === "cross-site") {
    return NextResponse.json({ error: "Direct API access forbidden" }, { status: 403 });
  }

  const sessionId = req.cookies.get("JSESSIONID")?.value;
  if (!sessionId) {
    const errPayload: ApiErrorResponse = {
      success: false,
      error: "Session expired. Please log in.",
      code: "SESSION_EXPIRED",
      expired: true,
    };
    const response = NextResponse.json(errPayload, { status: 401 });
    response.cookies.set("auth_session", "", { maxAge: 0, path: "/" });
    return response;
  }

  try {
    const res = await axios.get(`${BASE_URL}/web/student/search/IM`, {
      params: { flag: "IM" },
      headers: {
        Cookie: `JSESSIONID=${sessionId}`,
        Accept: "application/json,text/html",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Referer: `${BASE_URL}/web/student/studenthome`,
        "Sec-Fetch-Site": "same-origin",
        "Sec-Fetch-Mode": "cors",
        "Sec-Fetch-Dest": "empty",
      },
      timeout: REQUEST_TIMEOUT,
      validateStatus: () => true,
    });

    const lower = typeof res.data === "string" ? res.data.toLowerCase() : "";
    const isHtml = lower.includes("<html") || lower.includes("<!doctype");
    const responseMessage =
      typeof res.data === "object" && res.data !== null
        ? String((res.data as { message?: unknown }).message ?? "").toLowerCase()
        : "";

    // GGSIPU returns 401 {"status":"ERROR","message":"Service not Authorized"} or 404 when IM is disabled.
    const isServiceDisabled =
      res.status === 403 ||
      res.status === 404 ||
      lower.includes("not authorized") ||
      responseMessage.includes("not authorized");

    if (isServiceDisabled) {
      const errPayload: ApiErrorResponse = {
        success: false,
        error: "Internal Marks are currently closed on GGSIPU.",
        code: "FEATURE_UNAVAILABLE",
      };
      return NextResponse.json(errPayload, {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }

    const isLoginHtml = isHtml && (lower.includes('name="passwd"') || lower.includes("/web/login"));
    const sessionExpired =
      res.status === 401 ||
      isLoginHtml ||
      lower.includes("please login") ||
      lower.includes("no session") ||
      lower.includes("session expired") ||
      lower.includes("session timeout") ||
      lower.includes("please relogin");

    if (sessionExpired) {
      const errPayload: ApiErrorResponse = {
        success: false,
        error: "Session expired. Please log in again.",
        code: "SESSION_EXPIRED",
        expired: true,
      };
      const response = NextResponse.json(errPayload, {
        status: 401,
        headers: { "Cache-Control": "no-store" },
      });
      response.cookies.set("JSESSIONID", "", { maxAge: 0, path: "/api" });
      response.cookies.set("auth_session", "", { maxAge: 0, path: "/" });
      return response;
    }

    if (isHtml) {
      const errPayload: ApiErrorResponse = {
        success: false,
        error: "GGSIPU portal returned an error page.",
        code: "UPSTREAM_ERROR",
      };
      return NextResponse.json(errPayload, {
        status: 502,
        headers: { "Cache-Control": "no-store" },
      });
    }

    let parsed: any = typeof res.data === "string" ? JSON.parse(res.data) : res.data;

    // Handle GGSIPU envelope { status: "OK", message: "..." }
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      if (parsed.status === "ERROR") {
        if (isNoRecordMessage(parsed.message)) {
          const empty: ApiSuccessResponse<StdIM[]> = { success: true, data: [] };
          return NextResponse.json(empty, { headers: { "Cache-Control": "no-store" } });
        }
        if (String(parsed.message ?? "").toLowerCase().includes("not authorized")) {
          const errPayload: ApiErrorResponse = {
            success: false,
            error: "Internal Marks are currently closed on GGSIPU.",
            code: "FEATURE_UNAVAILABLE",
          };
          return NextResponse.json(errPayload, {
            status: 404,
            headers: { "Cache-Control": "no-store" },
          });
        }
        throw new Error(parsed.message || "Failed to fetch internal marks");
      }
      if (parsed.status === "OK" && parsed.message) {
        parsed = typeof parsed.message === "string" ? JSON.parse(parsed.message) : parsed.message;
      }
    }

    const data: StdIM[] = Array.isArray(parsed) ? parsed : [];

    const successPayload: ApiSuccessResponse<StdIM[]> = {
      success: true,
      data,
    };

    return NextResponse.json(successPayload, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    const axiosErr = err as AxiosError;

    if (axiosErr.code === "ECONNABORTED" || axiosErr.code === "ETIMEDOUT") {
      const errPayload: ApiErrorResponse = {
        success: false,
        error: "Internal marks request timed out.",
        code: "NETWORK_ERROR",
      };
      return NextResponse.json(errPayload, { status: 504 });
    }

    if (axiosErr.code === "ECONNREFUSED" || axiosErr.code === "ENOTFOUND") {
      const errPayload: ApiErrorResponse = {
        success: false,
        error: "Cannot connect to GGSIPU portal.",
        code: "NETWORK_ERROR",
      };
      return NextResponse.json(errPayload, { status: 503 });
    }

    const errPayload: ApiErrorResponse = {
      success: false,
      error: (err as Error)?.message || "Failed to fetch internal marks",
      code: "UPSTREAM_ERROR",
    };
    return NextResponse.json(errPayload, { status: 502 });
  }
};
