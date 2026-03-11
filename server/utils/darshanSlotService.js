const DarshanSlot = require("../models/DarshanSlot");

const DEFAULT_SLOT_CAPACITY = 50;
const DEFAULT_SLOT_DURATION_MINUTES = 120;
const DEFAULT_SLOT_WINDOWS = [
  ["6:00 AM", "8:00 AM"],
  ["8:00 AM", "10:00 AM"],
  ["10:00 AM", "12:00 PM"],
  ["12:00 PM", "2:00 PM"],
  ["2:00 PM", "4:00 PM"],
  ["4:00 PM", "6:00 PM"],
  ["6:00 PM", "8:00 PM"],
];

const parseClockTime = (value) => {
  if (!value || typeof value !== "string") {
    return null;
  }

  const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  if (!match) {
    return null;
  }

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3].toUpperCase();

  if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) {
    return null;
  }

  if (meridiem === "AM") {
    hours = hours === 12 ? 0 : hours;
  } else {
    hours = hours === 12 ? 12 : hours + 12;
  }

  return hours * 60 + minutes;
};

const formatClockTime = (totalMinutes) => {
  const normalizedMinutes = ((totalMinutes % (24 * 60)) + (24 * 60)) % (24 * 60);
  const hours24 = Math.floor(normalizedMinutes / 60);
  const minutes = normalizedMinutes % 60;
  const meridiem = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;

  return `${hours12}:${String(minutes).padStart(2, "0")} ${meridiem}`;
};

const normalizeDateOnly = (dateValue) => {
  if (!dateValue) {
    return null;
  }

  if (typeof dateValue === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    return new Date(`${dateValue}T00:00:00.000Z`);
  }

  const parsedDate = new Date(dateValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  return new Date(Date.UTC(
    parsedDate.getUTCFullYear(),
    parsedDate.getUTCMonth(),
    parsedDate.getUTCDate()
  ));
};

const buildSlotTemplates = (temple) => {
  const openMinutes = parseClockTime(temple?.openTime);
  const closeMinutes = parseClockTime(temple?.closeTime);

  if (
    openMinutes === null ||
    closeMinutes === null ||
    closeMinutes <= openMinutes
  ) {
    return DEFAULT_SLOT_WINDOWS.map(([startTime, endTime]) => ({
      label: `${startTime} - ${endTime}`,
      startTime,
      endTime,
      maxCapacity: DEFAULT_SLOT_CAPACITY,
    }));
  }

  const templates = [];
  let cursor = openMinutes;

  while (cursor < closeMinutes) {
    const endMinutes = Math.min(cursor + DEFAULT_SLOT_DURATION_MINUTES, closeMinutes);
    const startTime = formatClockTime(cursor);
    const endTime = formatClockTime(endMinutes);

    templates.push({
      label: `${startTime} - ${endTime}`,
      startTime,
      endTime,
      maxCapacity: DEFAULT_SLOT_CAPACITY,
    });

    if (endMinutes === closeMinutes) {
      break;
    }

    cursor = endMinutes;
  }

  return templates.length > 0
    ? templates
    : DEFAULT_SLOT_WINDOWS.map(([startTime, endTime]) => ({
        label: `${startTime} - ${endTime}`,
        startTime,
        endTime,
        maxCapacity: DEFAULT_SLOT_CAPACITY,
      }));
};

const ensureDarshanSlotsForDate = async (temple, dateValue) => {
  const normalizedDate = normalizeDateOnly(dateValue);

  if (!normalizedDate) {
    throw new Error("Invalid darshan date");
  }

  const slotTemplates = buildSlotTemplates(temple);

  await DarshanSlot.bulkWrite(
    slotTemplates.map((template) => ({
      updateOne: {
        filter: {
          temple: temple._id,
          date: normalizedDate,
          label: template.label,
        },
        update: {
          $setOnInsert: {
            temple: temple._id,
            date: normalizedDate,
            label: template.label,
            startTime: template.startTime,
            endTime: template.endTime,
            maxCapacity: template.maxCapacity,
            bookedCount: 0,
            status: "active",
          },
        },
        upsert: true,
      },
    })),
    { ordered: false }
  );

  return DarshanSlot.find({ temple: temple._id, date: normalizedDate }).sort({ startTime: 1, label: 1 });
};

const serializeDarshanSlot = (slotDocument) => {
  const remainingCapacity = Math.max(slotDocument.maxCapacity - slotDocument.bookedCount, 0);

  return {
    _id: slotDocument._id,
    temple: slotDocument.temple,
    date: slotDocument.date,
    label: slotDocument.label,
    startTime: slotDocument.startTime,
    endTime: slotDocument.endTime,
    maxCapacity: slotDocument.maxCapacity,
    bookedCount: slotDocument.bookedCount,
    remainingCapacity,
    isAvailable: slotDocument.status === "active" && remainingCapacity > 0,
    status: slotDocument.status,
  };
};

module.exports = {
  normalizeDateOnly,
  ensureDarshanSlotsForDate,
  serializeDarshanSlot,
};