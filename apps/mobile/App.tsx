import React, { useMemo, useState } from "react";
import { Button, SafeAreaView, ScrollView, Text, TextInput, View } from "react-native";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

function devHeaders() {
  return {
    "x-dev-user-id": "user_operator_demo",
    "x-dev-org-id": "org_operator_demo",
    "x-dev-org-type": "TOUR_OPERATOR",
    "x-dev-roles": "OPERATOR_AGENT"
  };
}

export default function App() {
  const [pickupLabel, setPickupLabel] = useState("SSR Airport");
  const [dropoffLabel, setDropoffLabel] = useState("Hotel (North)");
  const [passengers, setPassengers] = useState("2");
  const [vehicleTypeRequested, setVehicleTypeRequested] = useState("SEDAN");
  const pickupAt = useMemo(() => new Date(Date.now() + 60 * 60 * 1000).toISOString(), []);
  const [status, setStatus] = useState<string>("");

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Text style={{ fontSize: 20, fontWeight: "600" }}>Operator quick booking (demo)</Text>

        <View style={{ gap: 6 }}>
          <Text>Pickup</Text>
          <TextInput value={pickupLabel} onChangeText={setPickupLabel} style={{ borderWidth: 1, padding: 10, borderRadius: 8 }} />
        </View>
        <View style={{ gap: 6 }}>
          <Text>Dropoff</Text>
          <TextInput value={dropoffLabel} onChangeText={setDropoffLabel} style={{ borderWidth: 1, padding: 10, borderRadius: 8 }} />
        </View>
        <View style={{ gap: 6 }}>
          <Text>Passengers</Text>
          <TextInput value={passengers} onChangeText={setPassengers} keyboardType="number-pad" style={{ borderWidth: 1, padding: 10, borderRadius: 8 }} />
        </View>
        <View style={{ gap: 6 }}>
          <Text>Vehicle type</Text>
          <TextInput value={vehicleTypeRequested} onChangeText={setVehicleTypeRequested} style={{ borderWidth: 1, padding: 10, borderRadius: 8 }} />
        </View>

        <Button
          title="Submit request"
          onPress={async () => {
            setStatus("Submitting...");
            const res = await fetch(`${API_BASE_URL}/bookings`, {
              method: "POST",
              headers: { "content-type": "application/json", ...devHeaders() },
              body: JSON.stringify({
                pickupLabel,
                dropoffLabel,
                pickupAt,
                passengers: Number(passengers),
                vehicleTypeRequested
              })
            });
            const text = await res.text();
            setStatus(res.ok ? `Created: ${JSON.parse(text).id}` : `Error: ${text}`);
          }}
        />

        <Text>{status}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

