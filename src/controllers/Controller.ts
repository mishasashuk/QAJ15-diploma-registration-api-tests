import { APIRequestContext } from "@playwright/test";

export class Controller {
  private request: APIRequestContext;
  private baseUrl: string;

  constructor(request: APIRequestContext, baseUrl: string) {
    this.request = request;
    this.baseUrl = `${baseUrl}/v3/b`;
  }

  async getBin(id: string) {
    return this.request.get(`${this.baseUrl}/${id}`);
  }

  async deleteBin(id: string) {
    return this.request.delete(`${this.baseUrl}/${id}`);
  }

  async createBin(payload: object | string) {
    return this.request.post(this.baseUrl, {
      data: payload,
      headers: {
        "Content-Type": "application/json",
        "X-Bin-Private": "true",
      },
    });
  }

  async createBinWithoutHeader(payload: object) {
    return this.request.post(this.baseUrl, {
      data: JSON.stringify(payload),
      headers: {},
    });
  }

  async updateBin(id: string, payload: object) {
    return this.request.put(`${this.baseUrl}/${id}`, {
      data: payload,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }

  async updateBinWithoutHeader(id: string, payload: object) {
    return this.request.put(`${this.baseUrl}/${id}`, {
      data: JSON.stringify(payload),
      headers: {},
    });
  }
}
