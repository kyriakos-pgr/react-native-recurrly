import ListHeading from "@/components/ListHeading";
import SubscriptionCard from "@/components/SubscriptionCard";
import UpcomingSubscriptionCard from "@/components/UpcomingSubscriptionCard";
import { useUser } from "@clerk/expo";
import dayjs from "dayjs";
import { useState } from "react";
import { FlatList, Image, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HOME_BALANCE, HOME_SUBSCRIPTIONS, UPCOMING_SUBSCRIPTIONS } from "../../constants/data";
import { icons } from "../../constants/icons";
import images from "../../constants/images";
import { formatCurrency } from "../../constants/lib/utils";
import "../../global.css";


export default function Index() {
  const { user, isLoaded } = useUser();
  const [expandedSusbscriptionId, setExpandedSubscriptionId] =  useState<string |
  null>(null);
  return (
    <SafeAreaView className="flex-1 bg-background pt-2" edges={["top"]}>
      <FlatList 
      ListHeaderComponent={() => (
        <>
              <View className="home-header">
        <View className="home-user">
          <Image
           source={
              user?.imageUrl
              ? { uri: user.imageUrl }
              : images.avatar
                  }
            className="home-avatar"
          />
          <Text className="home-user-name">
           {isLoaded
            ? user?.username ||
            user?.firstName ||
            user?.primaryEmailAddress?.emailAddress ||
            "User"
            : "Loading..."}
          </Text>
        </View>

        <Image source={icons.add} className="home-add-icon" />
      </View>

    <View className="home-balance-card">
      <Text className="home-balance-label">Balance</Text>
      <View className="home-balance-row">
        <Text className="home-balance-amount">{formatCurrency(HOME_BALANCE.amount)}</Text>
        <Text className="home-balance-date">
          {dayjs(HOME_BALANCE.nextRenewalDate).format('MM/DD')}
        </Text>
        </View>
        </View>

        <View className="mb-5">
      <ListHeading title= "Upcoming" />

      <FlatList
       data={UPCOMING_SUBSCRIPTIONS} 
       renderItem={({ item }) => ( <UpcomingSubscriptionCard { ... item}  /> )}
        keyExtractor={(item)=> item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        ListEmptyComponent={<Text className="home-empty-state">No upcoming renewals yet...</Text>}
        />
        </View>
        <ListHeading title= "All Subscription" />
        </>
      )}
      data={HOME_SUBSCRIPTIONS}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
      <SubscriptionCard
      { ...item} 
      expanded={expandedSusbscriptionId === item.id}
      onPress={()=> setExpandedSubscriptionId((currentId) =>
      (currentId === item.id ? null : item.id))}
      />
    )}
    extraData={expandedSusbscriptionId}
    ItemSeparatorComponent={() => <View className="h-4" />}
    contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
    showsVerticalScrollIndicator={false}
    ListEmptyComponent={<Text className="home-empty-state">No subscriptions yet.
    </Text>}
    contentContainerClassName="pb-20"
  />
    </SafeAreaView>
  );
}
