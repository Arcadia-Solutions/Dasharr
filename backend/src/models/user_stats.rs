#![allow(clippy::redundant_field_names, reason = "soa_derive-generated code")]
use chrono::{DateTime, Local};
use serde::{Deserialize, Serialize};
use soa_derive::StructOfArray;
use sqlx::prelude::FromRow;
use std::fmt;
use utoipa::ToSchema;

#[derive(Debug, Deserialize, Serialize, ToSchema, Clone)]
#[serde(rename_all = "snake_case")]
pub enum StatsInterval {
    Day,
    Week,
    Month,
}

impl fmt::Display for StatsInterval {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            StatsInterval::Day => write!(f, "day"),
            StatsInterval::Week => write!(f, "week"),
            StatsInterval::Month => write!(f, "month"),
        }
    }
}

#[derive(Debug, Default, Deserialize, Serialize, FromRow, StructOfArray, ToSchema)]
#[soa_attr(Vec, derive(Deserialize, Serialize, ToSchema))]
pub struct UserProfileScraped {
    pub avatar: String,
    // #[schema(value_type = String, format = DateTime)]
    // pub last_access: NaiveDateTime,
    pub uploaded: i64,
    pub uploaded_real: Option<i64>,
    pub downloaded: i64,
    pub downloaded_real: Option<i64>,
    pub ratio: f32,
    pub required_ratio: Option<f32>,
    pub rank_uploaded: Option<i32>,
    pub rank_downloaded: Option<i32>,
    pub rank_uploads: Option<i32>,
    pub rank_requests: Option<i32>,
    pub rank_bounty: Option<i32>,
    pub rank_posts: Option<i32>,
    pub rank_artists: Option<i32>,
    pub rank_overall: Option<f32>,
    pub class: String,
    // pub paranoia: Option<i32>,
    pub paranoia_text: Option<String>,
    pub donor: Option<bool>,
    pub warned: Option<bool>,
    pub posts: Option<i32>,
    pub torrent_comments: Option<i32>,
    pub collages_started: Option<i32>,
    pub collages_contrib: Option<i32>,
    pub requests_filled: Option<i32>,
    pub requests_voted: Option<i32>,
    pub uploaded_torrents: Option<i32>,
    pub groups: Option<i32>,
    pub seeding: Option<i32>,
    pub leeching: Option<i32>,
    pub snatched: Option<i32>,
    pub invited: Option<i32>,
    pub bonus_points: Option<i64>,
    pub bonus_points_per_hour: Option<f32>,
    pub seed_size: Option<i64>,
    pub average_seed_time: Option<i64>,
}

#[derive(Debug, Default, Deserialize, Serialize, FromRow, StructOfArray, ToSchema)]
#[soa_attr(Vec, derive(Deserialize, Serialize, ToSchema))]
pub struct UserProfile {
    #[sqlx(flatten)]
    #[serde(flatten)]
    #[nested_soa]
    pub profile: UserProfileScraped,
    #[schema(value_type = String, format = DateTime)]
    pub scraped_at: DateTime<Local>,
    pub indexer_id: i32,
}

impl UserProfileVec {
    pub fn from_vec(profiles: Vec<UserProfile>) -> Self {
        profiles.into_iter().collect()
    }
}

#[derive(Serialize, ToSchema)]
pub struct IndexerStats {
    pub indexer_id: i32,
    #[schema(value_type = Vec<String>, format = DateTime)]
    pub scraped_at: Vec<DateTime<Local>>,
    pub profile: UserProfileScrapedVec,
}

impl IndexerStats {
    pub fn group_by_indexer(profiles: Vec<UserProfile>) -> Vec<Self> {
        let mut groups: std::collections::BTreeMap<i32, Vec<UserProfile>> =
            std::collections::BTreeMap::new();
        for profile in profiles {
            groups.entry(profile.indexer_id).or_default().push(profile);
        }
        groups
            .into_iter()
            .map(|(indexer_id, profiles)| {
                let scraped_at = profiles.iter().map(|p| p.scraped_at).collect();
                let profile = profiles.into_iter().map(|p| p.profile).collect();
                IndexerStats {
                    indexer_id,
                    scraped_at,
                    profile,
                }
            })
            .collect()
    }
}

/// Numeric stats that can be plotted on the overview cards
#[derive(Debug, Deserialize, ToSchema, Clone, Copy)]
#[serde(rename_all = "snake_case")]
pub enum StatMetric {
    Uploaded,
    UploadedReal,
    Downloaded,
    DownloadedReal,
    Ratio,
    SeedSize,
    Seeding,
    Leeching,
    Snatched,
    UploadedTorrents,
    AverageSeedTime,
    BonusPoints,
    BonusPointsPerHour,
    RequestsFilled,
    RequestsVoted,
    Posts,
    TorrentComments,
    CollagesContrib,
    CollagesStarted,
    Invited,
    Groups,
    RankOverall,
    RankUploaded,
    RankDownloaded,
    RankUploads,
    RankRequests,
    RankBounty,
    RankPosts,
    RankArtists,
}

impl StatMetric {
    pub fn value(self, p: &UserProfileScraped) -> Option<f64> {
        let int = |v: Option<i32>| v.map(f64::from);
        let big = |v: Option<i64>| v.map(|v| v as f64);
        match self {
            Self::Uploaded => Some(p.uploaded as f64),
            Self::UploadedReal => big(p.uploaded_real),
            Self::Downloaded => Some(p.downloaded as f64),
            Self::DownloadedReal => big(p.downloaded_real),
            Self::Ratio => Some(f64::from(p.ratio)),
            Self::SeedSize => big(p.seed_size),
            Self::Seeding => int(p.seeding),
            Self::Leeching => int(p.leeching),
            Self::Snatched => int(p.snatched),
            Self::UploadedTorrents => int(p.uploaded_torrents),
            Self::AverageSeedTime => big(p.average_seed_time),
            Self::BonusPoints => big(p.bonus_points),
            Self::BonusPointsPerHour => p.bonus_points_per_hour.map(f64::from),
            Self::RequestsFilled => int(p.requests_filled),
            Self::RequestsVoted => int(p.requests_voted),
            Self::Posts => int(p.posts),
            Self::TorrentComments => int(p.torrent_comments),
            Self::CollagesContrib => int(p.collages_contrib),
            Self::CollagesStarted => int(p.collages_started),
            Self::Invited => int(p.invited),
            Self::Groups => int(p.groups),
            Self::RankOverall => p.rank_overall.map(f64::from),
            Self::RankUploaded => int(p.rank_uploaded),
            Self::RankDownloaded => int(p.rank_downloaded),
            Self::RankUploads => int(p.rank_uploads),
            Self::RankRequests => int(p.rank_requests),
            Self::RankBounty => int(p.rank_bounty),
            Self::RankPosts => int(p.rank_posts),
            Self::RankArtists => int(p.rank_artists),
        }
    }
}

/// Latest value in the period, and how much it changed since the first one
#[derive(Debug, PartialEq, Serialize, ToSchema)]
pub struct ValueChange {
    pub current: f64,
    pub change: f64,
}

impl ValueChange {
    /// None when no value is stored in the period
    pub fn from_values(values: &[Option<f64>]) -> Option<Self> {
        let mut known = values.iter().flatten();
        let first = *known.next()?;
        let last = known.last().copied().unwrap_or(first);
        Some(ValueChange {
            current: last,
            change: last - first,
        })
    }
}

/// What a home page card needs: one series to plot, and a few summary values
#[derive(Serialize, ToSchema)]
pub struct IndexerOverview {
    pub indexer_id: i32,
    #[schema(value_type = Vec<String>, format = DateTime)]
    pub scraped_at: Vec<DateTime<Local>>,
    /// The requested metric, one value per interval
    pub values: Vec<Option<f64>>,
    pub metric: Option<ValueChange>,
    pub ratio: Option<ValueChange>,
    pub bonus_points: Option<ValueChange>,
    /// Real upload when the site tracks it (excludes upload bought with bonus points), raw upload otherwise
    pub uploaded: Option<ValueChange>,
    /// Real download when the site tracks it, raw download otherwise
    pub downloaded: Option<ValueChange>,
    /// Last known warning status in the period
    pub warned: Option<bool>,
}

impl IndexerOverview {
    pub fn from_profiles(profiles: Vec<UserProfile>, metric: StatMetric) -> Vec<Self> {
        let mut groups: std::collections::BTreeMap<i32, Vec<UserProfile>> =
            std::collections::BTreeMap::new();
        for profile in profiles {
            groups.entry(profile.indexer_id).or_default().push(profile);
        }
        groups
            .into_iter()
            .map(|(indexer_id, profiles)| {
                let series = |m: StatMetric| -> Vec<Option<f64>> {
                    profiles.iter().map(|p| m.value(&p.profile)).collect()
                };
                let real_or_raw = |real: StatMetric, raw: StatMetric| {
                    ValueChange::from_values(&series(real))
                        .or_else(|| ValueChange::from_values(&series(raw)))
                };
                let values = series(metric);
                IndexerOverview {
                    indexer_id,
                    scraped_at: profiles.iter().map(|p| p.scraped_at).collect(),
                    metric: ValueChange::from_values(&values),
                    ratio: ValueChange::from_values(&series(StatMetric::Ratio)),
                    bonus_points: ValueChange::from_values(&series(StatMetric::BonusPoints)),
                    uploaded: real_or_raw(StatMetric::UploadedReal, StatMetric::Uploaded),
                    downloaded: real_or_raw(StatMetric::DownloadedReal, StatMetric::Downloaded),
                    warned: profiles.iter().rev().find_map(|p| p.profile.warned),
                    values,
                }
            })
            .collect()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn value_change_uses_first_and_last_known_values() {
        assert_eq!(
            ValueChange::from_values(&[None, Some(4.0), Some(9.0), None]),
            Some(ValueChange {
                current: 9.0,
                change: 5.0
            })
        );
        assert_eq!(
            ValueChange::from_values(&[Some(7.0)]),
            Some(ValueChange {
                current: 7.0,
                change: 0.0
            })
        );
        assert_eq!(ValueChange::from_values(&[None, None]), None);
    }
}
