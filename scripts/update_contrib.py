"""Refresh contrib.json (the portfolio's contribution heatmap) from GitHub's GraphQL API.

Runs daily in GitHub Actions. Covers Jan 1 of the current year through today.
Output: {"year": 2026, "total": N, "weeks": [[[date, count, level], ...], ...]}
"""
import datetime as dt
import json
import os
import urllib.request

USER = "Tejesh18"
LEVEL = {"NONE": 0, "FIRST_QUARTILE": 1, "SECOND_QUARTILE": 2, "THIRD_QUARTILE": 3, "FOURTH_QUARTILE": 4}

year = dt.date.today().year
query = """query($u:String!,$from:DateTime!,$to:DateTime!){user(login:$u){contributionsCollection(from:$from,to:$to){
  contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}}}"""
body = json.dumps({"query": query, "variables": {"u": USER, "from": f"{year}-01-01T00:00:00Z", "to": f"{year}-12-31T23:59:59Z"}})
req = urllib.request.Request("https://api.github.com/graphql", data=body.encode(),
                             headers={"Authorization": f"bearer {os.environ['GH_TOKEN']}", "Content-Type": "application/json"})
cal = json.load(urllib.request.urlopen(req))["data"]["user"]["contributionsCollection"]["contributionCalendar"]
weeks = [[[d["date"], d["contributionCount"], LEVEL[d["contributionLevel"]]] for d in w["contributionDays"]] for w in cal["weeks"]]
with open("contrib.json", "w") as f:
    json.dump({"year": year, "total": cal["totalContributions"], "weeks": weeks}, f, separators=(",", ":"))
print(year, cal["totalContributions"])
