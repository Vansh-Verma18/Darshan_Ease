import { useEffect, useState } from "react";
import API from "../services/api";
import TempleCard from "../components/TempleCard";

function TempleList() {

  const [temples, setTemples] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [sort, setSort] = useState("name-asc");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, page: 1 });

  useEffect(() => {

    const fetchTemples = async () => {
      try {

        const response = await API.get("/temples", {
          params: {
            search,
            location: locationFilter,
            sort,
            page,
            limit: 6,
          },
        });

        console.log("Temples from API:", response.data);

        // Handle different API formats
        const templeData =
          Array.isArray(response.data)
            ? response.data
            : Array.isArray(response.data.temples)
            ? response.data.temples
            : [];

        setTemples(templeData);
        setPagination(response.data.pagination || { totalPages: 1, page: 1 });

      } catch (err) {

        console.error(err);
        setError("Failed to load temples from server");

      } finally {

        setLoading(false);

      }
    };

    fetchTemples();

  }, [search, locationFilter, sort, page]);

  useEffect(() => {
    setPage(1);
  }, [search, locationFilter, sort]);

  if (loading) {
    return (
      <div className="text-center mt-5">
        <div className="spinner-border text-warning"></div>
        <h4 className="mt-3">Loading temples...</h4>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center mt-5 text-danger">
        <h3>{error}</h3>
      </div>
    );
  }

  return (
    <div>

      {/* Hero Section */}
      <div className="bg-light py-5 text-center shadow-sm">
        <h1 className="fw-bold">Explore Sacred Temples 🙏</h1>
        <p className="text-muted">
          Book darshan slots at India's most sacred temples
        </p>
      </div>

      {/* Temple Cards */}
      <div className="container mt-5">

        <div className="card shadow-sm border-0 p-3 mb-4">
          <div className="row g-3 align-items-end">
            <div className="col-md-5">
              <label className="form-label fw-semibold">Search Temple</label>
              <input
                type="text"
                className="form-control"
                placeholder="Search by temple name"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label fw-semibold">Location</label>
              <input
                type="text"
                className="form-control"
                placeholder="Filter by location"
                value={locationFilter}
                onChange={(event) => setLocationFilter(event.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label fw-semibold">Sort By</label>
              <select
                className="form-select"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                <option value="name-asc">Name: A to Z</option>
                <option value="name-desc">Name: Z to A</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {temples.length === 0 ? (
          <h4 className="text-center">No temples available</h4>
        ) : (

          <div className="row g-4">

            {temples
              .filter((temple) => temple && temple.name)
              .map((temple, index) => (

                <div
                  className="col-lg-4 col-md-6"
                  key={temple._id || temple.id || index}
                >
                  <TempleCard temple={temple} />
                </div>

              ))}

          </div>

        )}

        {pagination.totalPages > 1 && (
          <div className="d-flex justify-content-center gap-2 mt-4 mb-5">
            <button
              className="btn btn-outline-secondary"
              disabled={page === 1}
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            >
              Previous
            </button>
            <span className="align-self-center fw-semibold">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              className="btn btn-outline-secondary"
              disabled={page === pagination.totalPages}
              onClick={() => setPage((prev) => Math.min(prev + 1, pagination.totalPages))}
            >
              Next
            </button>
          </div>
        )}

      </div>

    </div>
  );
}

export default TempleList;