# Smart Learning Recommendations - Performance Design Decisions

## Overview
This document highlights **performance-related design decisions** that require confirmation before proceeding with implementation.

---

## ✅ Decision 1: Daily Caching Strategy (CRITICAL)

### Requirement
Generate recommendations **once per day** (on first login) and cache for the entire day.

### Benefits
- **Cost Savings**: ~95% reduction in AI API calls (1 call/day vs multiple per day)
- **Speed**: Instant load from cache vs 1-3 second AI generation
- **User Experience**: No loading delays on dashboard refreshes

### Implementation Options

#### **Option A: Database-Based Daily Cache (RECOMMENDED)**
- Store in `recommendation_daily_cache` table
- Query: `WHERE user_id = ? AND generated_date = CURRENT_DATE`
- **Pros**: 
  - Persistent across sessions
  - Survives server restarts
  - Queryable for analytics
  - Simple implementation
- **Cons**: 
  - Database query overhead (~5-10ms with index)
  - Slightly slower than in-memory

#### **Option B: In-Memory Cache + Database Tracking**
- In-memory cache (Map/Redis) for fast access
- Database table to track daily generation
- **Pros**: 
  - Fastest access (~1ms)
  - Still persistent via database tracking
- **Cons**: 
  - More complex implementation
  - Memory usage (~5MB for 1000 users)
  - Lost on server restart (but can rebuild from DB)

#### **Option C: Hybrid (In-Memory + Database Fallback)**
- Try in-memory first, fallback to database
- **Pros**: 
  - Best performance (fast + persistent)
- **Cons**: 
  - Most complex
  - Higher memory usage

### ⚠️ **DECISION REQUIRED**: Which option? (A, B, or C)

**Recommendation**: **Option A** (Database-Based)
- Simple and reliable
- Performance is acceptable (5-10ms is negligible)
- No memory concerns
- Easier to maintain

---

## ⚠️ Decision 2: Cache Invalidation Strategy

### Question: When should we invalidate the daily cache?

#### **Option 1: Invalidate on ANY Progress Update**
- Any topic status change, practice completion, etc.
- **Pros**: Always fresh recommendations
- **Cons**: More AI calls (may regenerate 2-3 times per day)
- **Cost Impact**: Medium (2-3x daily calls vs 1x)

#### **Option 2: Invalidate only on SIGNIFICANT Updates**
- Topic completed, exam practice done, major progress milestones
- **Pros**: Balance between freshness and cost
- **Cons**: May miss some progress updates
- **Cost Impact**: Low (1-2x daily calls)

#### **Option 3: Never Invalidate During Day**
- Cache for entire day, regenerate next day
- **Pros**: Lowest cost, fastest performance
- **Cons**: Recommendations may be stale if significant progress made
- **Cost Impact**: Minimal (1x daily call)

### ⚠️ **DECISION REQUIRED**: Which option? (1, 2, or 3)

**Recommendation**: **Option 2** (Significant Updates Only)
- Balance between freshness and cost
- Invalidate on:
  - Topic completed (status changed to "Revised" or "Practiced")
  - Exam practice completed
  - New exam added/removed
  - Teaching schedule changed
- Don't invalidate on:
  - Minor progress updates
  - Page refreshes
  - Navigation

---

## ⚠️ Decision 3: Context Hash Calculation

### Question: What should trigger cache invalidation based on context changes?

### Context Hash Should Include:
- [ ] Student progress (topics taught/revised/practiced counts)
- [ ] Exam information (upcoming exam, days remaining)
- [ ] Teaching schedule (topics scheduled today/this week)
- [ ] Performance metrics (practice accuracy, mastery levels)
- [ ] Learning patterns (velocity, preferences)

### ⚠️ **DECISION REQUIRED**: Which factors should trigger invalidation?

**Recommendation**: Include all factors, but use **tolerance thresholds**:
- Progress changes < 5% → Don't invalidate
- New exam added → Invalidate
- Teaching schedule changed → Invalidate
- Performance metrics changed significantly (>10%) → Invalidate

---

## ⚠️ Decision 4: Cache Expiration Time

### Question: When should the cache expire?

### Options:
1. **End of Day (23:59:59)** - Recommended
   - Natural daily boundary
   - Regenerates next day automatically
   - Simple logic

2. **24 Hours from Generation**
   - More flexible
   - May regenerate at different times each day
   - More complex logic

3. **Midnight + X Hours**
   - Fixed time each day (e.g., 6 AM)
   - Predictable
   - May not align with user's day

### ⚠️ **DECISION REQUIRED**: Which option? (1, 2, or 3)

**Recommendation**: **Option 1** (End of Day)
- Simple and intuitive
- Aligns with "daily" concept
- Easy to implement

---

## Performance Considerations Summary

### ✅ Optimizations Implemented:
1. **Cache-First Strategy**: Check cache before any data gathering
2. **Database Indexes**: Fast lookups with `(user_id, generated_date)` index
3. **Parallel Data Fetching**: When generating new recommendations
4. **Lazy Context Hash**: Only calculate if cache exists

### ⚠️ Potential Issues & Solutions:

#### Issue 1: Stale Recommendations
- **Problem**: If student makes significant progress during the day
- **Solution**: Invalidate cache on significant updates (Option 2)
- **Trade-off**: May regenerate once more per day

#### Issue 2: Database Query Performance
- **Problem**: Cache lookup adds query overhead
- **Solution**: Proper indexes, expected < 10ms
- **Acceptable**: Yes, negligible impact

#### Issue 3: Memory Usage (if using in-memory cache)
- **Problem**: Memory consumption for cached data
- **Solution**: Estimate ~5KB per user, ~5MB for 1000 users
- **Acceptable**: Yes, minimal impact

#### Issue 4: Cache Invalidation Race Conditions
- **Problem**: Multiple requests invalidating simultaneously
- **Solution**: Use database transactions, atomic updates
- **Implementation**: Use `ON CONFLICT` for upsert operations

---

## Cost Analysis

### Without Daily Caching:
- User logs in 5 times per day
- 5 AI API calls per user per day
- 1000 active users = 5,000 API calls/day
- Cost: ~$50-100/day (depending on model)

### With Daily Caching:
- User logs in 5 times per day
- 1 AI API call per user per day (first login)
- 1000 active users = 1,000 API calls/day
- Cost: ~$10-20/day
- **Savings: 80% reduction**

### With Smart Invalidation (Option 2):
- Average 1.5 AI API calls per user per day
- 1000 active users = 1,500 API calls/day
- Cost: ~$15-30/day
- **Savings: 70% reduction**

---

## Next Steps

1. **Confirm Decision 1**: Caching strategy (A, B, or C)
2. **Confirm Decision 2**: Invalidation strategy (1, 2, or 3)
3. **Confirm Decision 3**: Context hash factors
4. **Confirm Decision 4**: Cache expiration time

Once confirmed, proceed with implementation.

---

**Status**: ⏳ Awaiting Decisions
