import { useState, useCallback } from "react";
import toast from "react-hot-toast";
import { BarChart3, RefreshCw } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import LocationSearch from "../components/market/LocationSearch";
import MarketSummaryCards from "../components/market/MarketSummaryCards";
import CompetitorTable from "../components/market/CompetitorTable";
import PriceComparisonCards from "../components/market/PriceComparisonCards";
import AIRecommendationCard from "../components/market/AIRecommendationCard";
import {
  getCompetitors, createCompetitor, updateCompetitor, deleteCompetitor,
  searchPlaces, analyzePricing, getMarketSummary,
} from "../api/marketApi";

export default function MarketAnalysis() {
  const [competitors, setCompetitors] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [priceRange, setPriceRange] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [lastQuery, setLastQuery] = useState({});

  const fetchCompetitors = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const res = await getCompetitors({ ...params, page, limit: 10 });
      setCompetitors(res.data.data);
      setTotalPages(res.data.pagination.totalPages);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [page]);

  const fetchSummary = useCallback(async (params = {}) => {
    setSummaryLoading(true);
    try {
      const res = await getMarketSummary(params);
      setSummary(res.data);
      setPriceRange(res.data.priceRange);
    } catch {
      // silent — summary is optional
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  const handleSearch = async (query) => {
    setLastQuery(query);
    setPage(1);
    setAnalysis(null);
    await fetchCompetitors(query);
    await fetchSummary(query);
  };

  const handleNearbySearch = async (query) => {
    if (!query.city && !query.area && !query.pincode) {
      return toast.error("Enter a city, area, or pincode first");
    }
    setNearbyLoading(true);
    try {
      const res = await searchPlaces(query);
      const places = res.data.places;
      if (!places || places.length === 0) {
        toast.error("No gyms found nearby");
        return;
      }
      toast.success(`Found ${places.length} nearby gyms`);

      for (const place of places) {
        try {
          await createCompetitor({
            name: place.name,
            address: place.address,
            city: query.city,
            area: query.area,
            pincode: query.pincode,
            rating: place.rating,
            latitude: place.latitude,
            longitude: place.longitude,
            source: "google_places",
          });
        } catch {
          // skip duplicates
        }
      }
      await fetchCompetitors(query);
      await fetchSummary(query);
      toast.success("Nearby gyms added to your list");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setNearbyLoading(false);
    }
  };

  const handleAnalyzePricing = async () => {
    if (competitors.length === 0) {
      return toast.error("Add some competitors first");
    }
    setAnalysisLoading(true);
    setAnalysis(null);
    try {
      const res = await analyzePricing(lastQuery);
      setAnalysis(res.data);
      toast.success("Pricing analysis complete");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAnalysisLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Market Price Analyzer" description="Research competitors and get AI-powered pricing recommendations">
        <BarChart3 className="text-primary" size={20} />
      </PageHeader>

      <LocationSearch
        onSearch={handleSearch}
        onNearbySearch={handleNearbySearch}
        loading={loading}
        nearbyLoading={nearbyLoading}
      />

      <MarketSummaryCards summary={summary} loading={summaryLoading} />

      {priceRange && (
        <PriceComparisonCards priceRange={priceRange} totalCompetitors={summary?.totalCompetitors} />
      )}

      <CompetitorTable
        competitors={competitors}
        loading={loading}
        page={page}
        totalPages={totalPages}
        onRefresh={() => fetchCompetitors(lastQuery)}
        onCreate={createCompetitor}
        onUpdate={updateCompetitor}
        onDelete={deleteCompetitor}
        onPageChange={(p) => { setPage(p); fetchCompetitors({ ...lastQuery, page: p }); }}
      />

      {competitors.length > 0 && (
        <div className="flex justify-center">
          <button
            onClick={handleAnalyzePricing}
            disabled={analysisLoading}
            className="btn btn-primary gap-2"
          >
            {analysisLoading ? (
              <span className="loading loading-spinner loading-sm" />
            ) : (
              <RefreshCw size={16} />
            )}
            {analysisLoading ? "Analyzing..." : "Analyze Pricing with AI"}
          </button>
        </div>
      )}

      <AIRecommendationCard analysis={analysis} loading={analysisLoading} />
    </div>
  );
}
