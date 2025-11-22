# Weighted Random Chance Microservice

> This ~~Meeting~~ Microservice could have been a~~n~~ ~~Email~~ Function

A Hono microservice that generates weighted random chances based on a JSON DSL input.

## API

Microservice queries are all done via POST requests to the `/rng` endpoint.

### Quick Example

The request data is sent in the following format:

```json
[
  {
    "name": "Critical",
    "cases": [
      {
        "value": true,
        "chance": 0.2
      }
      {
        "value": false,
      }
    ]
  },
  {
    "name": "Primary Flavor",
    "cases": [
      {
        "value": "Sweet",
        "chance": 0.2
      },
      {
        "value": "Spicy",
        "chance": 0.1
      }
    ]
  }
]
```

The example shows a roll for Critical with a 20% chance to return `true` and remaining chance to return `false` along
with a second roll for Flavor with a 20% chance for "Sweet", 10% chance for "Spicy", and remaining chance to return as
null.

The return value might be as follows:

```json
[
  {
    "name": "Critical",
    "result": true
  },
  {
    "name": "Primary Flavor",
    "result": null
  }
]
```

### Full Specification

A request is a list of Events each containing Cases which are mutually exclusive results. Events are rolled separately
while Cases are mutually exclusive. Each event must either consist of either a single Case with a Fallback Case or a
list of chances with an optional fallback values. The chance of cases is given as a fraction of 1.0 and the total of all
cases must not exceed 1.0.

An Event is defined with the following shape:

```typescript
type Event = {
  name: string;
  cases: Case[];
};
```

A Case is defined with the following shape:

```typescript
type Case = {
  value: string | number | boolean | null;
  chance?: number;
};
```

Cases have a value and chance. Cases with no chance are Fallback Cases.

Return values are given as a list of Results corresponding to each Event given. Results are comprised of the name of the
Event with a value of the rolled Case's value or Fallback Case's value.

A Result is defined with the following shape:

```typescript
type Result = {
  name: string;
  value: string | number | boolean | null;
};
```

## Installation

This program requires `node` and `npm` or `pnpm`. You can ensure they are installed with the following command:

```bash
node -v
npm -v
# OR
pnpm -v
```

Install dependencies:

```bash
npm install
```

Run the program:

```bash
npm run build
npm run start
```

The API will be launched at port `4664`.
