import { Icon } from "./Icons";
import type { Solution } from "../data/solutions";
import { Link } from "../lib/navigation";

const details: Record<string,[string,string]> = {
  ecommerce:["cart","Product catalogues, checkout and order tracking."],
  "small-business":["storefront","Service pages, local enquiries and bookings."],
  "website-redesign":["layers","Refresh your design and preserve existing URLs."],
  "custom-web-apps":["code","SaaS dashboards, admin panels and client portals."],
  "website-developer-delhi-ncr":["map-pin","Plan a local project with our New Delhi team."],
  "restaurant-website-development":["dining","Mobile menus, QR ordering and table requests."],
  "salon-website-development":["scissors","Service galleries, stylist profiles and appointments."],
  "real-estate-website-development":["home","Property listings, viewing requests and CRM tools."]
};

export function GuideCards({items}:{items:readonly Solution[]}) {
  return <div className="wx-guides">
    {items.map(item=>{
      const [icon,copy]=details[item.slug]??["globe",item.description];
      return <Link key={item.slug} to={"/solutions/"+item.slug} className="wx-guide lux-card lux-hover">
        <span className="wx-guide-top">
          <span className="wx-emblem"><Icon name={icon} className="size-5"/></span>
          <span className="wx-go"><Icon name="arrow-up-right" className="size-4"/></span>
        </span>
        <span className="display wx-guide-name">{item.name}</span>
        <span className="wx-guide-copy">{copy}</span>
      </Link>;
    })}
  </div>;
}
