"""ResourceWise Commodity Price Dashboard - CherryPy API."""
import cherrypy
from apscheduler.schedulers.background import BackgroundScheduler

import market_data

FRONTEND_ORIGIN = "http://localhost:5173"


def cors_headers() -> None:
    cherrypy.response.headers["Access-Control-Allow-Origin"] = FRONTEND_ORIGIN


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


if __name__ == "__main__":
    scheduler = BackgroundScheduler()
    scheduler.add_job(market_data.tick, "interval", seconds=2, id="price-tick")
    scheduler.start()

    cherrypy.config.update({
        "server.socket_host": "127.0.0.1",
        "server.socket_port": 8080,
    })

    cherrypy.tree.mount(CommoditiesAPI(), "/api/commodities", {
        "/": {
            "request.dispatch": cherrypy.dispatch.MethodDispatcher(),
            "tools.cors_headers.on": True,
        }
    })

    try:
        cherrypy.engine.start()
        cherrypy.engine.block()
    finally:
        scheduler.shutdown(wait=False)
