/** The agent's tools. The names are shared by the server (which declares them) and the browser (which runs them). */
export const AGENT_TOOLS = {
  findLaw: 'find_law',
  updateCase: 'update_case_file',
  applicationFields: 'get_application_fields',
  prepareApplication: 'prepare_application',
  urgentHelp: 'show_urgent_help',
} as const;

/** The agent keeps talking while these run, and their results are not talked about. For the others it waits. */
export const SILENT_TOOLS: ReadonlySet<string> = new Set([AGENT_TOOLS.updateCase, AGENT_TOOLS.urgentHelp]);
