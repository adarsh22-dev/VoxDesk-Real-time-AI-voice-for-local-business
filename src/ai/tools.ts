export interface ToolDefinition {
  type: "function";
  name: string;
  description: string;
  parameters: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    type: "function",
    name: "lookup_faq",
    description:
      "Search the business knowledge base / FAQs to answer a caller's question about policies, hours, pricing, location, etc.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "The caller's question or keywords to search for.",
        },
      },
      required: ["query"],
    },
  },
  {
    type: "function",
    name: "list_services",
    description:
      "List the services this business offers, including duration and price.",
    parameters: {
      type: "object",
      properties: {},
    },
  },
  {
    type: "function",
    name: "check_availability",
    description:
      "Check available appointment time slots for a given date. Use before booking.",
    parameters: {
      type: "object",
      properties: {
        date: {
          type: "string",
          description: "Date to check in YYYY-MM-DD format.",
        },
        service_id: {
          type: "string",
          description: "Optional service id to book.",
        },
      },
      required: ["date"],
    },
  },
  {
    type: "function",
    name: "book_appointment",
    description:
      "Book an appointment for the caller. Confirm name, phone, and time before calling this.",
    parameters: {
      type: "object",
      properties: {
        customer_name: { type: "string", description: "Caller's full name." },
        customer_phone: {
          type: "string",
          description: "Caller's phone number.",
        },
        scheduled_at: {
          type: "string",
          description: "Appointment start time in ISO 8601 format.",
        },
        service_id: {
          type: "string",
          description: "Optional service id being booked.",
        },
        notes: {
          type: "string",
          description: "Optional notes about the appointment.",
        },
      },
      required: ["customer_name", "customer_phone", "scheduled_at"],
    },
  },
  {
    type: "function",
    name: "transfer_to_human",
    description:
      "Transfer the caller to a human team member when they explicitly ask for a person or the request is outside your abilities.",
    parameters: {
      type: "object",
      properties: {
        reason: {
          type: "string",
          description: "Short reason for the transfer.",
        },
      },
      required: ["reason"],
    },
  },
];

export const TOOL_NAMES = new Set(TOOL_DEFINITIONS.map((t) => t.name));

export interface CheckAvailabilityArgs {
  date: string;
  service_id?: string;
}

export interface BookAppointmentArgs {
  customer_name: string;
  customer_phone: string;
  scheduled_at: string;
  service_id?: string;
  notes?: string;
}

export interface LookupFaqArgs {
  query: string;
}

export interface TransferArgs {
  reason: string;
}
