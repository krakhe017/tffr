import React from 'react';import {Text,TextInput,TouchableOpacity,View,StyleSheet,ActivityIndicator} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
export const C={a:'#7C3AED',b:'#06B6D4',bg:'#F5F3FF',ink:'#1E1B4B',mute:'#6B7280',ok:'#10B981',bad:'#EF4444'};
export const Screen=({children,style})=><View style={[{flex:1,backgroundColor:C.bg,padding:20,paddingTop:56},style]}>{children}</View>;
export const H=({children})=><Text style={{fontSize:26,fontWeight:'800',color:C.ink,marginBottom:16}}>{children}</Text>;
export const Input=p=><TextInput placeholderTextColor="#9CA3AF" autoCapitalize="none" {...p} style={[s.input,p.style]}/>;
export const Btn=({title,onPress,busy,ghost,style})=>(
  <TouchableOpacity disabled={busy} onPress={onPress} style={[{marginVertical:6},style]}>
    {ghost?<View style={[s.btn,{backgroundColor:'#EDE9FE'}]}><Text style={[s.bt,{color:C.a}]}>{title}</Text></View>
    :<LinearGradient colors={[C.a,C.b]} start={{x:0,y:0}} end={{x:1,y:1}} style={s.btn}>{busy?<ActivityIndicator color="#fff"/>:<Text style={s.bt}>{title}</Text>}</LinearGradient>}
  </TouchableOpacity>);
export const Card=({children,style})=><View style={[s.card,style]}>{children}</View>;
const s=StyleSheet.create({input:{backgroundColor:'#fff',borderRadius:14,padding:14,marginVertical:6,fontSize:16,color:C.ink,borderWidth:1,borderColor:'#E5E7EB'},
 btn:{borderRadius:16,paddingVertical:15,alignItems:'center'},bt:{color:'#fff',fontWeight:'700',fontSize:16},
 card:{backgroundColor:'#fff',borderRadius:20,padding:16,marginVertical:8,shadowColor:'#000',shadowOpacity:.06,shadowRadius:10,elevation:2}});
