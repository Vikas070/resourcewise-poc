"""ResourceWise Commodity Price Dashboard - CherryPy API."""
import cherrypy
from apscheduler.schedulers.background import BackgroundScheduler

import market_data

FRONTEND_ORIGIN = "http://localhost:5173"

scheduler = BackgroundScheduler()


def cors_headers() -> None:
    headers = cherrypy.response.headers
    headers["Access-Control-Allow-Origin"] = FRONTEND_ORIGIN
    headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    headers["Access-Control-Allow-Headers"] = "Content-Type"


cherrypy.tools.cors_headers = cherrypy.Tool("before_finalize", cors_headers)


class CommoditiesAPI:
    exposed = True

    @cherrypy.tools.json_out()
    def GET(self, symbol: str | None = None, history: str | None = None):
        if symbol and history is not None:
            rows = market_data.get_history(symbol)
            if rows is None:
                raise cherrypy.HTTPError(404, f"Unknown symbol '{symbol}'")
            return rows
        return market_data.get_snapshot()


class TickRateAPI:
    exposed = True

    @cherrypy.tools.json_out()
    def GET(self):
        return {"intervalSeconds": market_data.get_tick_interval()}

    @cherrypy.tools.json_out()
    @cherrypy.tools.json_in()
    def POST(self):
        requested = float(cherrypy.request.json.get("intervalSeconds", 2))
        seconds = market_data.set_tick_interval(requested)
        scheduler.reschedule_job("price-tick", trigger="interval", seconds=seconds)
        return {"intervalSeconds": seconds}

    def OPTIONS(self):
        cherrypy.response.status = 204
        return ""


if __name__ == "__main__":
    scheduler.add_job(market_data.tick, "interval", seconds=market_data.get_tick_interval(), id="price-tick")
    scheduler.start()

    cherrypy.config.update({
        "server.socket_host": "127.0.0.1",
        "server.socket_port": 8080,
    })

    app_config = {
        "/": {
            "request.dispatch": cherrypy.dispatch.MethodDispatcher(),
            "tools.cors_headers.on": True,
        }
    }
    cherrypy.tree.mount(CommoditiesAPI(), "/api/commodities", app_config)
    cherrypy.tree.mount(TickRateAPI(), "/api/tick-rate", app_config)

    try:
        cherrypy.engine.start()
        cherrypy.engine.block()
    finally:
        scheduler.shutdown(wait=False)
