import { fetchApi } from "../hooks/fetchApi";

/**
 * API service for use in loaders and non-React contexts
 * This is a non-hook version of useFetch for use outside React components
 */
const api = {
  /**
   * GET request
   */
  get: async (endpoint, params = null) => {
    try {
      const response = await fetchApi.get(endpoint, {
        params: { ...params },
      });
      return {
        status: "ok",
        data: response.data,
        links: response.data.links,
        meta: response.data.meta,
      };
    } catch (error) {
      return { status: "error", error: error.response };
    }
  },

  /**
   * POST request
   */
  post: async (endpoint, data) => {
    try {
      const response = await fetchApi.post(endpoint, data);
      return { status: "ok", data: response.data };
    } catch (error) {
      return { status: "error", error: error.response };
    }
  },

  /**
   * PUT request
   */
  put: async (endpoint, data) => {
    try {
      const response = await fetchApi.put(endpoint, data);
      return { status: "ok", data: response.data };
    } catch (error) {
      return { status: "error", error: error.response };
    }
  },

  /**
   * DELETE request
   */
  delete: async (endpoint) => {
    try {
      const response = await fetchApi.delete(endpoint);
      return { status: "ok", data: response.data };
    } catch (error) {
      return { status: "error", error: error.response };
    }
  },
};

export default api;
