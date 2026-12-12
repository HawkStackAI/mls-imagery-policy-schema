return {
  LrSdkVersion = 6.0,
  LrSdkMinimumVersion = 6.0,
  LrToolkitIdentifier = "app.relto.photo.rules",
  LrPluginName = "RELTO MLS Photo Rules",
  LrPluginInfoUrl = "https://hawkstackai.github.io/relto/connect/",
  LrLibraryMenuItems = {{ title = "Check virtual staging rules...", file = "Check.lua" }},
  LrExportFilterProvider = { title = "RELTO MLS checklist", file = "Filter.lua", id = "reltoChecklist" },
  VERSION = {major=0,minor=1,revision=0,build=1}
}
