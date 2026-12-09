// Input is local seconds since midnight; SVG uses clockwise degrees from 12.
extern "C" __attribute__((export_name("hour_angle")))
double hour_angle(unsigned seconds) { return (seconds % 43200) / 120.0; }
extern "C" __attribute__((export_name("minute_angle")))
double minute_angle(unsigned seconds) { return (seconds % 3600) / 10.0; }
