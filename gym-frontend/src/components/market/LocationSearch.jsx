import { useState } from "react";
import { Search, MapPin } from "lucide-react";

export default function LocationSearch({ onSearch, onNearbySearch, loading, nearbyLoading }) {
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [pincode, setPincode] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch({ city: city.trim(), area: area.trim(), pincode: pincode.trim() });
  };

  const handleNearby = () => {
    onNearbySearch({ city: city.trim(), area: area.trim(), pincode: pincode.trim() });
  };

  return (
    <form onSubmit={handleSearch} className="bg-base-100 rounded-2xl border border-base-200 p-4 shadow-sm">
      <div className="flex flex-col sm:flex-row gap-3 items-end">
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="form-control">
            <label className="label py-1"><span className="label-text font-medium">City</span></label>
            <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Mumbai" className="input input-bordered input-sm" />
          </div>
          <div className="form-control">
            <label className="label py-1"><span className="label-text font-medium">Area / Locality</span></label>
            <input value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g. Andheri West" className="input input-bordered input-sm" />
          </div>
          <div className="form-control">
            <label className="label py-1"><span className="label-text font-medium">Pincode</span></label>
            <input value={pincode} onChange={(e) => setPincode(e.target.value)} placeholder="e.g. 400053" className="input input-bordered input-sm" />
          </div>
        </div>
        <div className="flex gap-2">
          <button type="submit" disabled={loading} className="btn btn-primary btn-sm gap-1.5">
            {loading ? <span className="loading loading-spinner loading-xs" /> : <Search size={15} />}
            Search
          </button>
          <button type="button" onClick={handleNearby} disabled={nearbyLoading} className="btn btn-outline btn-sm gap-1.5">
            {nearbyLoading ? <span className="loading loading-spinner loading-xs" /> : <MapPin size={15} />}
            Nearby
          </button>
        </div>
      </div>
    </form>
  );
}
