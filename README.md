# Local Auth Stack

Traefik + LLDAP + custom TypeScript ForwardAuth middleware.

**Flow:** `Request → Traefik → ForwardAuth (verify cookie) → Protected Microservice`

## Quick Start

```bash
make up
```

## URLs

| Port | URL | Description |
|------|-----|-------------|
| 80 | http://localhost/ | Protected Microservice |
| 9500 | http://localhost:9500/ | Protected Microservice (alt port) |
| 9501 | http://localhost:9501/ | Whoami (protected) |
| 17170 | http://localhost:17170/ | LLDAP admin UI |
| 8080 | http://localhost:8080/ | Traefik dashboard |

## Auth Routes

| Route | Description |
|-------|-------------|
| `/auth/login` | Login page |
| `/auth/register` | Registration page |
| `/auth/logout` | Logout |

## Default Login

`admin` / `adminpass`

## Network Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        public network                        │
│  ┌─────────┐                                                │
│  │ Traefik │ ◄── :80, :9500, :9501                          │
│  └────┬────┘                                                │
└───────┼─────────────────────────────────────────────────────┘
        │
┌───────┼─────────────────────────┐  ┌──────────────────────────────┐
│  auth-net (internal)            │  │  protected-net (internal)    │
│  ┌──────┐    ┌──────────────┐   │  │  ┌──────────────────────┐    │
│  │ LLDAP│◄───│Auth Middleware│◄──┼──┼──│ Protected Microservice│    │
│  └──────┘    └──────────────┘   │  │  ├──────────────────────┤    │
└─────────────────────────────────┘  │  │ Another App          │    │
                                     │  └──────────────────────┘    │
                                     └──────────────────────────────┘
```

Protected apps have no exposed ports and are only reachable through Traefik.

## Make Commands

```
make up      # Start (with build)
make down    # Stop
make logs    # View logs
make clean   # Stop and remove volumes
```
