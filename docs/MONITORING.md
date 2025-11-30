# Monitoring Guide

## Overview

The Expense Tracker application exposes Prometheus metrics and includes comprehensive health checks for monitoring application and infrastructure health.

## Metrics Endpoint

The application exposes metrics at `/metrics` on port 8000.

### Available Metrics

- **HTTP Request Metrics**
  - Request count by endpoint and status code
  - Request duration histograms
  - Active requests gauge

- **Database Metrics**
  - Connection pool statistics
  - Query execution times
  - Failed queries count

- **Cache Metrics**
  - Redis hit/miss ratios
  - Cache operation latencies
  - Connection status

- **Business Metrics**
  - Total transactions count
  - Transaction amounts by currency
  - API usage by endpoint

## Prometheus Configuration

### Automatic Discovery

The Service includes Prometheus scrape annotations:

```yaml
annotations:
  prometheus.io/scrape: "true"
  prometheus.io/port: "8000"
  prometheus.io/path: "/metrics"
```

Prometheus will automatically discover and scrape the metrics endpoint.

### ServiceMonitor (Prometheus Operator)

If using Prometheus Operator, enable the ServiceMonitor in `values.yaml`:

```yaml
monitoring:
  enabled: true
  serviceMonitor:
    enabled: true
    interval: 30s
    path: /metrics
```

Then deploy:
```bash
helm upgrade --install expense-backend . -f values.yaml --namespace expense
```

## Health Checks

### Health Endpoint

`GET /api/v1/health`

Returns the health status of the application and its dependencies.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-11-28T18:00:00Z",
  "database": "up",
  "redis": "up"
}
```

**Status Values:**
- `ok` - All systems operational
- `degraded` - One or more dependencies are down

### Kubernetes Probes

The deployment includes both liveness and readiness probes:

**Liveness Probe:**
- Checks if the application is running
- Restarts pod if it fails
- Initial delay: 30s
- Period: 10s

**Readiness Probe:**
- Checks if the application is ready to serve traffic
- Removes pod from service if it fails
- Initial delay: 10s
- Period: 5s

## Grafana Dashboards

### Accessing Grafana

If Grafana is deployed in your cluster:

```bash
kubectl port-forward -n monitoring svc/grafana 3000:80
```

Then access at `http://localhost:3000`

### Recommended Dashboards

1. **Application Overview**
   - Request rate and latency
   - Error rates
   - Pod resource usage

2. **Database Performance**
   - Query performance
   - Connection pool status
   - Slow queries

3. **Cache Performance**
   - Hit/miss ratios
   - Redis memory usage
   - Operation latencies

## Alerting

### Recommended Alerts

#### High Error Rate
```yaml
- alert: HighErrorRate
  expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.05
  for: 5m
  annotations:
    summary: "High error rate detected"
```

#### Database Connection Issues
```yaml
- alert: DatabaseDown
  expr: up{job="expense-backend"} == 0
  for: 1m
  annotations:
    summary: "Database connection failed"
```

#### High Memory Usage
```yaml
- alert: HighMemoryUsage
  expr: container_memory_usage_bytes{pod=~"backend-.*"} / container_spec_memory_limit_bytes > 0.9
  for: 5m
  annotations:
    summary: "Pod using >90% memory"
```

## Troubleshooting

### Metrics Not Appearing

1. **Check Service annotations:**
   ```bash
   kubectl get svc backend -n expense -o yaml | grep prometheus
   ```

2. **Verify metrics endpoint:**
   ```bash
   kubectl port-forward -n expense svc/backend 8000:8000
   curl http://localhost:8000/metrics
   ```

3. **Check Prometheus targets:**
   - Access Prometheus UI
   - Go to Status > Targets
   - Look for `expense-backend`

### Health Check Failing

1. **Check pod logs:**
   ```bash
   kubectl logs -n expense deployment/backend --tail=100
   ```

2. **Test health endpoint:**
   ```bash
   kubectl port-forward -n expense svc/backend 8080:8080
   curl http://localhost:8080/api/v1/health
   ```

3. **Check database connectivity:**
   ```bash
   kubectl exec -it -n expense deployment/backend -- mysql -h <rds-endpoint> -u admin -p
   ```

### HPA Not Scaling

1. **Check HPA status:**
   ```bash
   kubectl get hpa -n expense
   kubectl describe hpa backend -n expense
   ```

2. **Verify metrics server:**
   ```bash
   kubectl top nodes
   kubectl top pods -n expense
   ```

3. **Check resource requests are set:**
   ```bash
   kubectl get pod -n expense -o yaml | grep -A 5 resources
   ```

## Best Practices

1. **Set appropriate resource requests/limits** to enable HPA
2. **Monitor cache hit ratios** - aim for >80%
3. **Set up alerts** for critical metrics
4. **Review slow query logs** regularly
5. **Monitor pod restart counts** - frequent restarts indicate issues
