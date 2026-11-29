# Traceability: Project Charter 03: Garden Sonification

One row per requirement in `CHARTER.md`. A requirement closes only with evidence: an automated test, a recorded measurement, or a dated inspection note with a photo. Update the row in the same change that adds the evidence.

| ID | Requirement | Verification method | Evidence | Status |
|---|---|---|---|---|
| GSN-FR-001 | The node shall measure volumetric soil moisture (capacitive probe), illuminance in lux, air temperature in °C, and relative humidity in %. |  |  | Open |
| GSN-FR-002 | The node shall publish each channel once per second with a timestamp and a sequence number. |  |  | Open |
| GSN-FR-003 | The node shall reconnect automatically after loss of wireless link and shall buffer at least 600 s of samples for delivery on reconnection. |  |  | Open |
| GSN-FR-004 | The node shall report its supply voltage and link signal strength once per minute. |  |  | Open |
| GSN-FR-005 | Soil-moisture readings shall be calibrated at two points (dry probe in air, probe in saturated soil) and reported as 0 to 100%. |  |  | Open |
| GSN-FR-010 | The host shall log every received sample to persistent storage with its node timestamp and its receive timestamp. |  |  | Open |
| GSN-FR-011 | The mapping engine shall read its configuration from a declarative file that defines, per voice: source channel, transform, target parameter, range, and scale. |  |  | Open |
| GSN-FR-012 | The mapping engine shall provide these transforms: linear scaling, logarithmic scaling, rate of change over a configurable window, threshold event, and smoothing with a configurable time constant. |  |  | Open |
| GSN-FR-013 | The mapping engine shall quantize pitch outputs to a configurable musical scale and key. |  |  | Open |
| GSN-FR-014 | The mapping engine shall emit MIDI and OSC messages. |  |  | Open |
| GSN-FR-015 | The mapping engine shall run in two modes: live, from the incoming stream, and replay, from a log at a configurable time-compression factor from 1× to 1,000×. |  |  | Open |
| GSN-FR-016 | Replay of the same log with the same configuration shall produce an identical message sequence. |  |  | Open |
| GSN-FR-017 | The system shall flag a channel as stale if no sample arrives for 10 s and shall hold or fade the affected voices per configuration. |  |  | Open |
| GSN-NFR-001 | End-to-end latency from a sensor step change to the emitted control message shall be 500 ms or less in live mode, excluding the 1 s sample period. |  |  | Open |
| GSN-NFR-002 | The node shall operate from −5 °C to +50 °C ambient. |  |  | Open |
| GSN-NFR-003 | Logged data shall be exportable as CSV with one row per sample. |  |  | Open |
| GSN-NFR-004 | Mapping logic shall have unit tests for every transform in FR-012 and for scale quantization. |  |  | Open |
| GSN-SR-001 | All outdoor electronics shall operate at 24 VDC or below from a listed, isolated supply. |  |  | Open |
| GSN-SR-002 | The node enclosure shall be rated IP65 or better per IEC 60529, with cable glands on the underside and a drip loop on every cable. |  |  | Open |
| GSN-SR-003 | Any outdoor mains receptacle feeding the supply shall be GFCI-protected per NEC 210.8 and fitted with an in-use weatherproof cover. |  |  | Open |
| GSN-SR-004 | If a lithium battery is used, it shall have a protection circuit or battery management system, a fused output, and shading from direct sun. |  |  | Open |
| GSN-SR-005 | No cable shall be buried without conduit rated for the purpose, and no mains conductor shall be buried under this project. |  |  | Open |
| GSN-SR-006 | The system shall not record audio or video of neighboring properties. |  |  | Open |
| GSN-SR-007 | Published pieces shall use only self-generated sound or properly licensed synthesizer presets and samples. |  |  | Open |
