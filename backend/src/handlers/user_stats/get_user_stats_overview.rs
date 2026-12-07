use crate::{
    Dasharr,
    error::Result,
    models::user_stats::{IndexerOverview, StatMetric, StatsInterval},
};
use actix_web::{
    HttpResponse,
    web::{Data, Query},
};
use chrono::NaiveDateTime;
use serde::Deserialize;
use utoipa::{IntoParams, ToSchema};

#[derive(Debug, Deserialize, IntoParams, ToSchema)]
pub struct GetUserStatsOverviewQuery {
    /// Comma-separated list of indexer IDs
    pub indexer_ids: String,
    #[param(value_type = String, format = DateTime)]
    pub date_from: NaiveDateTime,
    #[param(value_type = String, format = DateTime)]
    pub date_to: NaiveDateTime,
    pub interval: StatsInterval,
    /// The stat to return a series for
    pub metric: StatMetric,
}

#[utoipa::path(
    get,
    operation_id = "Get user stats overview",
    tag = "User stats",
    path = "/api/user-stats/overview",
    params(GetUserStatsOverviewQuery),
    responses(
        (status = 200, description = "Successfully got the user stats overview", body=Vec<IndexerOverview>),
    )
)]
pub async fn exec(
    arc: Data<Dasharr>,
    query: Query<GetUserStatsOverviewQuery>,
) -> Result<HttpResponse> {
    let indexer_ids: Vec<i32> = query
        .indexer_ids
        .split(',')
        .filter_map(|s| s.trim().parse().ok())
        .collect();
    let user_stats = arc
        .pool
        .find_user_stats(
            &indexer_ids,
            &query.date_from,
            &query.date_to,
            &query.interval,
        )
        .await?;

    Ok(HttpResponse::Ok().json(IndexerOverview::from_profiles(user_stats, query.metric)))
}
