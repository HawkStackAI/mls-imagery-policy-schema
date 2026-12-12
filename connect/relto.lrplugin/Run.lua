local Tasks=import 'LrTasks'
local Dialogs=import 'LrDialogs'
local Http=import 'LrHttp'
local View=import 'LrView'
local Binding=import 'LrBinding'
local Context=import 'LrFunctionContext'
local policy=require 'Policy'
return function()
Tasks.startAsyncTask(function()
  Context.callWithContext("RELTO", function(ctx)
    local f=View.osFactory()
    local props=Binding.makePropertyTable(ctx)
    props.board=""
    props.label=false
    props.original=false
    local v=f:column{
      bind_to_object=props, spacing=f:control_spacing(),
      f:static_text{title="Only the board name goes to relto.app. No photo is read or changed."},
      f:popup_menu{value=View.bind("board"),items=policy.boards},
      f:checkbox{title="Disclosure on the photo",value=View.bind("label")},
      f:checkbox{title="Original included",value=View.bind("original")}
    }
    if Dialogs.presentModalDialog{title="RELTO • MLS checklist",contents=v,actionVerb="Check"}~="ok" then return end
    local body=policy.request(props.board)
    if not body then Dialogs.message("Select a destination MLS") return end
    local ok,raw,headers=Tasks.pcall(function()
      return Http.post("https://relto.app/api/mcp",body,{
        {field="Content-Type",value="application/json"},
        {field="Accept",value="application/json, text/event-stream"}
      },"POST",20)
    end)
    if not ok or not raw or not headers or headers.status~=200 then
      Dialogs.message("Review required","Policy lookup unavailable.","warning")
      return
    end
    Dialogs.message("RELTO • Manual review",policy.read(raw,props.board,props.label,props.original),"info")
  end)
end)
end
