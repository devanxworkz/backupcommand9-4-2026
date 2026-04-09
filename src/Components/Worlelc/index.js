import React, { useState, useEffect, useRef } from "react";
import Wapelement from "../Wapelement";
import { Calendar } from "lucide-react";
import LiveTracker from "../LiveTracker";
import { motion, AnimatePresence } from "framer-motion";
export default function Worlelc({ vin, liveData }) {
  const [startTime, setStartTime] = useState("");
  // console.log(liveData);
  const [endTime, setEndTime] = useState("");
  const [fetchParams, setFetchParams] = useState(null);
  const [activeTab, setActiveTab] = useState("live");
  const [loading, setLoading] = useState(false);
  const [autoMode, setAutoMode] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState(["Speed", "Battery"]);

  const dropdownRef = useRef(null);
  const [liveSelectedOptions, setLiveSelectedOptions] = useState([
  "Speed (km/h)",
  "Battery voltage (V)"
]);

 const liveOptionsList = [
  "Speed (km/h)",
  "ntc",
  "data",
  "Trip (km)",
  "Battery voltage (V)",
  "inah_by_charger",
  "inah_by_regen",
  "SOC (%)",
  "APU SOC",
  "Motor temp (°C)",
  "Controller mosfet temp (°C)",
  "BMS mosfet temp (°C)",
  "Inah (Ah)",
  "Outah (Ah)",
  "Remaining capacity (Ah)",
  "Current consumption (A)",
  "Rider Status",
  "Power State",
  "Current Gear",
  "Range",
  "Maps",
  "Front TPMS",
  "Rear TPMS",
  "CPU Temp",
  "PMIC Temp",
  "Skin Temp",
  "Reco Engine",
  "Tire Pressure",
  "Time",
  "Lat-long",
];
  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleCheckboxChange = (option) => {
    setSelectedOptions((prev) =>
      prev.includes(option)
        ? prev.filter((item) => item !== option)
        : [...prev, option]
    );
  };

  const formatDateTimeLocal = (date) => {
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
      date.getDate()
    )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  };

  // ✅ Default Time = Last 3 Hours
  const setDefaultTimes = () => {
    const now = new Date();
    const past3 = new Date(now.getTime() - 3 * 60 * 60 * 1000); // <-- CHANGED
    setStartTime(formatDateTimeLocal(past3));
    setEndTime(formatDateTimeLocal(now));
    setAutoMode(true);
    setErrorMsg("");
  };

  useEffect(() => {
    setDefaultTimes();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      if (autoMode) setDefaultTimes();
    }, 60000);
    return () => clearInterval(timer);
  }, [autoMode]);

  useEffect(() => {
    setFetchParams(null);
  }, [vin]);

  const handleLoadHistory = () => {
    if (!startTime || !endTime)
      return setErrorMsg("Please select both start and end times.");

    const start = new Date(startTime);
    const end = new Date(endTime);
    if (start >= end) return setErrorMsg("Start time must be earlier than end time.");

    setErrorMsg("");
    setFetchParams({ start: startTime, end: endTime });
    setActiveTab("history");
  };

  return (
    <div className="mt-2 w-full h-screen flex flex-col">
    <div className="flex items-center justify-between border-b border-[#FF9913]/30 pb-2">
  {/* LEFT → Tabs */}
  <div className="flex gap-2">
    <button
      onClick={() => { setActiveTab("live"); setShowDropdown(false); }}
      className={`px-4 py-2 rounded-lg text-sm font-Kanit ${
        activeTab === "live"
          ? "bg-green-500 text-black"
          : "bg-white/10 text-gray-300 hover:bg-white/20"
      }`}
    >
      Live
    </button>

    <button
      onClick={() => { setActiveTab("history"); setShowDropdown(false); }}
      className={`px-4 py-2 rounded-lg text-sm font-Kanit ${
        activeTab === "history"
          ? "bg-orange-500 text-black"
          : "bg-white/10 text-gray-300 hover:bg-white/20"
      }`}
    >
      History
    </button>
  </div>

  {/* RIGHT → Dropdown */}
   <div className="mt-1 mb-2 relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className={`flex items-center gap-2 px-2 py-1 text-xs sm:text-sm md:text-base rounded-md border border-[#FF9913]/40 
                transition-all duration-300 
                ${
                  showDropdown
                    ? "bg-[#FF9913]/20 text-[#FF9913]"
                    : "bg-white/10 text-gray-300 hover:bg-white/20"
                } w-full sm:w-auto justify-between`}
            >
              <span>
              {activeTab === "live" ? "Live Parameters" : "History Parameters"}
              </span>
            <svg
                className={`w-3 h-3 transition-transform duration-300 ${
                  showDropdown ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 20 20"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            <AnimatePresence>
              {showDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className="absolute z-[1000] mt-2 right-0 w-52 bg-[#111]/90 border border-[#FF9913]/30 rounded-lg shadow-lg p-3 overflow-auto max-h-80"
                >
                 {(activeTab === "live" ? liveOptionsList : [
                   "speed_kmph",
                  "tripkm",
                  "batvoltage",
                  "inah_by_charger",
                  "inah_by_regen",
                  "soc",
                  "apusoc",
                  "motortemp",
                  "controllermostemp",
                  "bmsmostemp",
                  "inah",
                  "outah",
                  "remainingcapacity_ah",
                  "currentconsumption",
                  "currentrider",
                  "ev_power_state",
                  "tirepressure",
                  "ntc",
                  "time",
                  "lat_long"
                ]).map((item) => {

                  const isLive = activeTab === "live";
                  const selected = isLive ? liveSelectedOptions : selectedOptions;

                  return (
                    <motion.label
                      key={item}
                      whileHover={{ scale: 1.02 }}
                      className="flex items-center gap-2 mb-2 text-gray-200 hover:text-[#FF9913] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selected.includes(item)}
                        onChange={() => {
                          if (isLive) {
                            setLiveSelectedOptions((prev) =>
                              prev.includes(item)
                                ? prev.filter((i) => i !== item)
                                : [...prev, item]
                            );
                          } else {
                            handleCheckboxChange(item);
                          }
                        }}
                        className="accent-[#FF9913]"
                      />
                      {item}
                    </motion.label>
                  );
                })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
      </div>

      {/* Controls */}
      {activeTab === "history" && (
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mt-5">
        {/* Time Pickers */}
        <div className="flex flex-col md:flex-row gap-2 md:items-center">
          <div className="relative w-full md:w-auto">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white pointer-events-none" />
            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => {
                setStartTime(e.target.value);
                setAutoMode(false);
              }}
              className="w-full rounded-xl border border-[#FF9913]/30 bg-black pl-10 pr-3 py-2 text-sm text-white outline-none hover:border-[#FF9913]/60 focus:border-[#FF9913]/90"
            />
          </div>

          <div className="relative w-full md:w-auto">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white pointer-events-none" />
            <input
              type="datetime-local"
              value={endTime}
              onChange={(e) => {
                setEndTime(e.target.value);
                setAutoMode(false);
              }}
              className="w-full rounded-xl border border-[#FF9913]/30 bg-black pl-10 pr-3 py-2 text-sm text-white outline-none hover:border-[#FF9913]/60 focus:border-[#FF9913]/90"
            />
          </div>

          {activeTab === "history" && (
            <div className="flex gap-3 mt-2 md:mt-0">
              <button
                onClick={handleLoadHistory}
                disabled={loading}
                className="rounded-xl px-6 py-2.5 text-sm font-Kanit text-black bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500"
              >
                {loading ? "Loading..." : "Load History"}
              </button>

              {!autoMode && (
                <button
                  onClick={setDefaultTimes}
                  className="rounded-xl px-6 py-2.5 text-sm font-Kanit text-black bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500"
                >
                  Set Default
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      )}

     {activeTab === "history" && errorMsg && (
  <div className="text-red-400 text-sm mt-2 font-medium">{errorMsg}</div>
)}

      <div className="relative w-full" style={{ height: "calc(100vh - 92px)" }}>
        {vin ? (
          activeTab === "live" ? (
            <LiveTracker vin={vin} liveData={liveData} selectedOptions={liveSelectedOptions}/>
          ) : fetchParams ? (
            <Wapelement
              vin={vin}
              start={fetchParams.start}
              end={fetchParams.end}
              applyFilter={fetchParams}
              selectedOptions={selectedOptions}
            />
          ) : (
            <div className="text-[#FF9913] mt-2">
              Select start & end time and click <b>Load History</b>
            </div>
          )
        ) : (
          <div className="text-white mt-2">Please select VIN to load map...</div>
        )}
      </div>
    </div>
  );
}
