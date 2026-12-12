-- Optional dialog-only export assistant. Never blocks, writes or rerenders a photo.
return {
  sectionForFilterInDialog = function(f, settings)
    return {
      title="RELTO MLS checklist",
      f:static_text{title="Manual check only. Export will continue independently."},
      f:push_button{title="Check destination MLS...",action=function()
        local run = require 'Run'; run()
      end}
    }
  end
}
