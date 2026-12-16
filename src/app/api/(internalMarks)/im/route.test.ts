import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import axios from "axios";

vi.mock("axios");
vi.mock("@/types/ApiResponse", () => ({
  ApiErrorResponse: {},
  ApiSuccessResponse: {},
}));
vi.mock("../../(auth)/captcha/route", () => ({
  BASE_URL: "https://examweb.ggsipu.ac.in",
}));

import { GET as imHandler } from "@/app/api/(internalMarks)/im/route";

const mockAxios = vi.mocked(axios);

describe("API Route: /api/im", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  function createRequest(cookies: Record<string, string> = {}) {
    const url = new URL("http://localhost/api/im");
    return new NextRequest(url, {
      method: "GET",
      headers: {
        Cookie: Object.entries(cookies).map(([k, v]) => `${k}=${v}`).join("; "),
      },
    });
  }

  it("returns 401 when JSESSIONID cookie is missing", async () => {
    const req = createRequest({});
    const response = await imHandler(req);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.code).toBe("SESSION_EXPIRED");
  });

  it("unwraps GGSIPU OK envelope and returns internal marks array", async () => {
    const mockIM = [
      {
        nrollno: "04016449823",
        stname: "Test Student",
        euno: 3,
        papercode: "ICT201",
        papername: "SOFTWARE ENGINEERING",
        maxmarks: 40,
        marks: 34,
      },
      {
        nrollno: "04016449823",
        stname: "Test Student",
        euno: 3,
        papercode: "ICT251",
        papername: "SOFTWARE ENGINEERING LAB",
        maxmarks: 40,
        marks: null,
      },
    ];

    mockAxios.get.mockResolvedValue({
      status: 200,
      data: JSON.stringify({ status: "OK", message: JSON.stringify(mockIM) }),
    });

    const req = createRequest({ JSESSIONID: "valid-session" });
    const response = await imHandler(req);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data).toEqual(mockIM);
    expect(mockAxios.get).toHaveBeenCalledWith(
      "https://examweb.ggsipu.ac.in/web/student/search/IM",
      expect.objectContaining({ params: { flag: "IM" } })
    );
  });

  it("returns 200 with empty list when GGSIPU reports no record found", async () => {
    mockAxios.get.mockResolvedValue({
      status: 200,
      data: JSON.stringify({ status: "ERROR", message: "No Record Found" }),
    });

    const req = createRequest({ JSESSIONID: "valid-session" });
    const response = await imHandler(req);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data).toEqual([]);
  });

  it("returns 401 when upstream returns HTML login redirect", async () => {
    mockAxios.get.mockResolvedValue({
      status: 200,
      data: '<html><body><form action="/web/login"><input name="passwd" /></form></body></html>',
    });

    const req = createRequest({ JSESSIONID: "expired-session" });
    const response = await imHandler(req);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.code).toBe("SESSION_EXPIRED");
  });

  it("returns 404 FEATURE_UNAVAILABLE without clearing cookies when GGSIPU returns Service not Authorized", async () => {
    mockAxios.get.mockResolvedValue({
      status: 401,
      data: JSON.stringify({ status: "ERROR", message: "Service not Authorized" }),
    });

    const req = createRequest({ JSESSIONID: "valid-session" });
    const response = await imHandler(req);
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.code).toBe("FEATURE_UNAVAILABLE");
    const setCookies = response.headers.getSetCookie().join("; ");
    expect(setCookies).not.toContain("auth_session");
    expect(setCookies).not.toContain("JSESSIONID");
  });

  it("returns 404 FEATURE_UNAVAILABLE when upstream returns 404", async () => {
    mockAxios.get.mockResolvedValue({
      status: 404,
      data: "Not Found",
    });

    const req = createRequest({ JSESSIONID: "valid-session" });
    const response = await imHandler(req);
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.code).toBe("FEATURE_UNAVAILABLE");
  });

  it("returns 502 when upstream returns a non-session HTML error page", async () => {
    mockAxios.get.mockResolvedValue({
      status: 200,
      data: "<html><body><h1>Internal Server Error</h1></body></html>",
    });

    const req = createRequest({ JSESSIONID: "valid-session" });
    const response = await imHandler(req);
    const data = await response.json();

    expect(response.status).toBe(502);
    expect(data.code).toBe("UPSTREAM_ERROR");
  });

  it("returns 504 on request timeout", async () => {
    const timeoutError = new Error("timeout") as any;
    timeoutError.code = "ECONNABORTED";
    mockAxios.get.mockRejectedValue(timeoutError);

    const req = createRequest({ JSESSIONID: "valid-session" });
    const response = await imHandler(req);
    const data = await response.json();

    expect(response.status).toBe(504);
    expect(data.code).toBe("NETWORK_ERROR");
  });
});
