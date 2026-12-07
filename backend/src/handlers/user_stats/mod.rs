pub mod get_user_stats;
pub mod get_user_stats_overview;
pub mod get_user_stats_prometheus;
pub mod scrape_user_stats;

use actix_web::web::{ServiceConfig, get, resource};

pub fn config(cfg: &mut ServiceConfig) {
    cfg.service(resource("").route(get().to(self::get_user_stats::exec)));
    cfg.service(resource("/overview").route(get().to(self::get_user_stats_overview::exec)));
    cfg.service(resource("/scrape").route(get().to(self::scrape_user_stats::exec)));
    cfg.service(
        resource("/{name}/prometheus").route(get().to(self::get_user_stats_prometheus::exec)),
    );
}
