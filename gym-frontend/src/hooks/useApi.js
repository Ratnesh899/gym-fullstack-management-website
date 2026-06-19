import { useState, useEffect, useCallback } from "react";

export function useApi(apiFunc, params = {}, immediate = true) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState("");

  const execute = useCallback(async (overrideParams) => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFunc(overrideParams || params);
      setData(res.data);
      return res.data;
    } catch (err) {
      const message = err.message || "Something went wrong";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunc]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [immediate, execute]);

  return { data, loading, error, execute, setData };
}
